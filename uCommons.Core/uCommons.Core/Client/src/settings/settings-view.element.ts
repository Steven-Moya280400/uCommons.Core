import { css, customElement, html, nothing, property, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { UMB_NOTIFICATION_CONTEXT } from '@umbraco-cms/backoffice/notification';
import { createApi } from '../shared/api.js';
import { errorText, toFieldError } from '../shared/errors.js';
import { fieldStyles, renderFields, type FieldError, type Values } from '../shared/fields.js';
import { commonTerm, findTerm } from '../shared/terms.js';
import type { SettingsModule } from './settings-module.js';

interface Settings {
  values: Values;
  version: number;
}

@customElement('ucommons-settings-view')
export class UCommonsSettingsViewElement extends UmbLitElement {
  @property({ attribute: false }) module!: SettingsModule;

  @state() private _settings?: Settings;
  @state() private _failed = false;
  @state() private _saving = false;
  @state() private _error?: FieldError;

  #send(method: string, body?: unknown) {
    return createApi(this.module.api)<Settings>(this, method, this.module.path ?? 'settings', body);
  }

  #term(key: string) {
    return commonTerm(this, this.module.terms, key);
  }

  override connectedCallback() {
    super.connectedCallback();
    this.#load();
  }

  async #load() {
    this._failed = false;
    this._error = undefined;

    try {
      this._settings = await this.#send('GET');
    } catch {
      this._failed = true;
    }
  }

  async #save() {
    if (this._saving) return;
    this._saving = true;
    this._error = undefined;

    try {
      this._settings = await this.#send('PUT', this._settings);
      const notifications = await this.getContext(UMB_NOTIFICATION_CONTEXT);
      notifications!.peek('positive', { data: { message: this.#term('saved') } });
    } catch (error) {
      this._error = toFieldError(error);
      await this.updateComplete;
      this.renderRoot.querySelector('.error')?.scrollIntoView({ block: 'center' });
    } finally {
      this._saving = false;
    }
  }

  override render() {
    if (this._failed) {
      return html`
        <p role="alert">${this.#term('loadFailed')}</p>
        <uui-button
          look="secondary"
          label=${this.#term('retry')}
          @click=${() => this.#load()}></uui-button>
      `;
    }

    if (!this._settings) return html`<uui-loader-bar></uui-loader-bar>`;

    const { values } = this._settings;
    const { terms, section, groups } = this.module;
    const visible = groups.flatMap((x) => x.fields).filter((x) => x.visible?.(values) ?? true);
    const isGeneral = this._error && !visible.some((x) => x.name === this._error!.field);

    return html`
      <p>${findTerm(this, [`${section}_intro`])}</p>
      ${isGeneral
        ? html`<p class="error" role="alert">
            ${errorText(this, terms, this._error!.code)}
          </p>`
        : nothing}
      ${groups.map(
        (group) => html`
          <uui-box headline=${this.localize.term(`${section}_${group.name}`)}>
            ${renderFields(this, {
              terms,
              section,
              fields: group.fields,
              values,
              error: this._error,
              onChange: (change) => {
                this._settings = { ...this._settings!, values: { ...this._settings!.values, ...change } };
              },
            })}
          </uui-box>
        `,
      )}
      <div id="actions">
        <uui-button
          look="primary"
          color="positive"
          label=${this.#term('save')}
          .state=${this._saving ? 'waiting' : undefined}
          @click=${this.#save}></uui-button>
      </div>
    `;
  }

  static override styles = [
    fieldStyles,
    css`
      :host {
        display: block;
      }

      p {
        margin-top: 0;
      }

      uui-box {
        margin-bottom: var(--uui-size-space-5);
      }

      #actions {
        display: flex;
        justify-content: flex-end;
        position: sticky;
        bottom: calc(var(--uui-size-layout-1) * -1);
        margin-bottom: calc(var(--uui-size-layout-1) * -1);
        padding: var(--uui-size-space-4) 0;
        background: var(--uui-color-background);
      }
    `,
  ];
}

export default UCommonsSettingsViewElement;
