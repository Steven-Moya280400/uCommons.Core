import { css, customElement, html, nothing, property, repeat, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { UMB_MODAL_MANAGER_CONTEXT, umbConfirmModal } from '@umbraco-cms/backoffice/modal';
import { UMB_NOTIFICATION_CONTEXT } from '@umbraco-cms/backoffice/notification';
import { createApi } from '../shared/api.js';
import { errorText, toFieldError } from '../shared/errors.js';
import { commonTerm, fieldTerm, findTerm } from '../shared/terms.js';
import { RULE_MODAL } from './rule-modal.token.js';
import { toCell, toColumn, toTitle, type Cell, type Rule, type RulesModule } from './rules-module.js';

@customElement('ucommons-rules-view')
export class UCommonsRulesViewElement extends UmbLitElement {
  @property({ attribute: false }) module!: RulesModule;

  @state() private _rules: Rule[] = [];
  @state() private _status: 'loading' | 'ready' | 'failed' = 'loading';

  #send<T>(method: string, path = '', body?: unknown) {
    return createApi(this.module.api)<T>(this, method, `${this.module.path}${path}`, body);
  }

  #term(key: string, ...args: string[]) {
    return commonTerm(this, this.module.terms, key, ...args);
  }

  override connectedCallback() {
    super.connectedCallback();
    this.#load();
  }

  async #load() {
    try {
      this._rules = await this.#send<Rule[]>('GET');
      this._status = 'ready';
    } catch {
      this._status = 'failed';
    }
  }

  async #edit(rule?: Rule) {
    const manager = await this.getContext(UMB_MODAL_MANAGER_CONTEXT);

    try {
      await manager!.open(this, RULE_MODAL, { data: { module: this.module, rule } }).onSubmit();
    } catch {
      return;
    }

    await this.#notify('positive', this.#term('saved'));
    await this.#load();
  }

  async #toggle(rule: Rule, toggle: string) {
    try {
      await this.#send('PUT', `/${rule.id}`, { ...rule, [toggle]: !rule[toggle] });
    } catch (error) {
      await this.#notifyError(error);
    }

    this._rules = this._rules.map((x) => (x === rule ? { ...x } : x));
    await this.#load();
  }

  async #delete(rule: Rule) {
    try {
      await umbConfirmModal(this, {
        headline: this.#term('deleteHeadline'),
        content: this.#term('deleteContent', toTitle(this.module, rule)),
        color: 'danger',
        confirmLabel: this.#term('delete'),
      });
    } catch {
      return;
    }

    try {
      await this.#send('DELETE', `/${rule.id}`);
      await this.#notify('positive', this.#term('deleted'));
    } catch (error) {
      await this.#notifyError(error);
    }

    await this.#load();
  }

  #notifyError(error: unknown) {
    return this.#notify('danger', errorText(this, this.module.terms, toFieldError(error).code));
  }

  async #notify(color: 'positive' | 'danger', message: string) {
    const notifications = await this.getContext(UMB_NOTIFICATION_CONTEXT);
    notifications!.peek(color, { data: { message } });
  }

  override render() {
    return html`
      <uui-box>
        <div id="toolbar">
          <p>${findTerm(this, [`${this.module.section}_intro`])}</p>
          <uui-button
            look="primary"
            color="positive"
            label=${this.#term('create')}
            @click=${() => this.#edit()}></uui-button>
        </div>
        ${this.#renderContent()}
      </uui-box>
    `;
  }

  #renderContent() {
    if (this._status === 'loading') return html`<uui-loader-bar></uui-loader-bar>`;

    if (this._status === 'failed') {
      return html`
        <p role="alert">${this.#term('loadFailed')}</p>
        <uui-button
          look="secondary"
          label=${this.#term('retry')}
          @click=${() => this.#load()}></uui-button>
      `;
    }

    if (this._rules.length === 0) {
      return html`<p id="empty">${findTerm(this, [`${this.module.section}_empty`, 'uCommons_empty'])}</p>`;
    }

    return html`
      <div id="table">
        <uui-table aria-label=${findTerm(this, [`${this.module.section}_headline`]) ?? this.module.path}>
          <uui-table-head>
            ${this.module.toggle
              ? html`<uui-table-head-cell>${this.#label(this.module.toggle)}</uui-table-head-cell>`
              : nothing}
            ${this.module.columns.map(
              (x) => html`<uui-table-head-cell>${this.#label(toColumn(x).name)}</uui-table-head-cell>`,
            )}
            <uui-table-head-cell></uui-table-head-cell>
          </uui-table-head>
          ${repeat(
            this._rules,
            (rule) => rule.id,
            (rule) => this.#renderRule(rule),
          )}
        </uui-table>
      </div>
    `;
  }

  #label(name: string) {
    return fieldTerm(this, this.module.terms, this.module.section, name);
  }

  #renderRule(rule: Rule) {
    const { toggle } = this.module;

    return html`
      <uui-table-row>
        ${toggle
          ? html`<uui-table-cell>
              <uui-toggle
                label=${`${this.#label(toggle)}: ${toTitle(this.module, rule)}`}
                .checked=${!!rule[toggle]}
                @change=${() => this.#toggle(rule, toggle)}
                ><span></span
              ></uui-toggle>
            </uui-table-cell>`
          : nothing}
        ${this.module.columns.map((x) => html`<uui-table-cell>${this.#renderCell(toCell(toColumn(x), rule))}</uui-table-cell>`)}
        <uui-table-cell>
          <div class="actions">
            <uui-button
              look="secondary"
              compact
              label=${this.#term('edit')}
              @click=${() => this.#edit(rule)}></uui-button>
            <uui-button
              look="secondary"
              color="danger"
              compact
              label=${this.#term('delete')}
              @click=${() => this.#delete(rule)}></uui-button>
          </div>
        </uui-table-cell>
      </uui-table-row>
    `;
  }

  #renderCell({ text, code, term }: Cell) {
    if (code) return html`<code>${code}</code>`;
    return term ? this.localize.term(term) : text;
  }

  static override styles = css`
    :host {
      display: block;
    }

    p {
      unicode-bidi: plaintext;
      text-align: left;
      margin-top: 0;
    }

    #toolbar {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: var(--uui-size-space-5);
    }

    #toolbar uui-button {
      flex-shrink: 0;
    }

    #empty {
      padding: var(--uui-size-layout-1);
      text-align: center;
    }

    #table {
      overflow-x: auto;
    }

    uui-table-cell,
    uui-table-head-cell {
      --uui-table-cell-padding: var(--uui-size-space-3);
    }

    code {
      display: inline-block;
      min-width: 12ch;
      overflow-wrap: anywhere;
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--uui-size-space-2);
    }
  `;
}

export default UCommonsRulesViewElement;
