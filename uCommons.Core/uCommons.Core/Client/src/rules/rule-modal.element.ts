import { customElement, html, nothing, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbModalBaseElement } from '@umbraco-cms/backoffice/modal';
import { createApi } from '../shared/api.js';
import { errorText, toFieldError } from '../shared/errors.js';
import { fieldStyles, renderFields, type FieldError, type Values } from '../shared/fields.js';
import { commonTerm } from '../shared/terms.js';
import type { RuleModalData } from './rule-modal.token.js';

@customElement('ucommons-rule-modal')
export class UCommonsRuleModalElement extends UmbModalBaseElement<RuleModalData, undefined> {
  @state() private _rule?: Values;
  @state() private _error?: FieldError;
  @state() private _saving = false;

  override connectedCallback() {
    super.connectedCallback();

    this._rule = { ...this.data!.module.defaults, ...this.data!.rule };
  }

  async #save() {
    if (this._saving) return;
    this._saving = true;
    this._error = undefined;

    try {
      const id = this.data?.rule?.id;
      const { api, path } = this.data!.module;
      const send = createApi(api);
      await (id ? send(this, 'PUT', `${path}/${id}`, this._rule) : send(this, 'POST', path, this._rule));
      this._submitModal();
    } catch (error) {
      this._error = toFieldError(error);
    } finally {
      this._saving = false;
    }
  }

  override render() {
    if (!this.data || !this._rule) return nothing;

    const { terms, section, fields } = this.data.module;
    const isGeneral =
      this._error &&
      !fields.some((x) => x.name === this._error!.field && (x.visible?.(this._rule!) ?? true));

    return html`
      <umb-body-layout headline=${commonTerm(this, terms, this.data.rule ? 'edit' : 'create')}>
        <uui-box>
          ${isGeneral
            ? html`<p class="error" role="alert">${errorText(this, terms, this._error!.code)}</p>`
            : nothing}
          ${renderFields(this, {
            terms,
            section,
            fields,
            values: this._rule,
            error: this._error,
            onChange: (change) => {
              this._rule = { ...this._rule!, ...change };
            },
          })}
        </uui-box>
        <div slot="actions">
          <uui-button
            look="secondary"
            label=${commonTerm(this, terms, 'cancel')}
            @click=${() => this._rejectModal()}></uui-button>
          <uui-button
            look="primary"
            color="positive"
            label=${commonTerm(this, terms, 'save')}
            .state=${this._saving ? 'waiting' : undefined}
            @click=${this.#save}></uui-button>
        </div>
      </umb-body-layout>
    `;
  }

  static override styles = fieldStyles;
}

export default UCommonsRuleModalElement;
