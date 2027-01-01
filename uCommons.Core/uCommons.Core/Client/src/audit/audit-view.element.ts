import { css, customElement, html, nothing, property, repeat, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { createApi } from '../shared/api.js';
import { commonTerm, fieldTerm, findTerm } from '../shared/terms.js';
import type { AuditModule } from './audit-module.js';

const PAGE_SIZE = 25;

const COLORS: Record<string, 'positive' | 'default' | 'danger'> = { Create: 'positive', Update: 'default', Delete: 'danger' };

interface AuditEntry {
  id: string;
  module: string;
  name: string | null;
  action: string;
  changedUtc: string;
  userName: string | null;
  changes: { field: string; oldValue: unknown; newValue: unknown }[];
}

@customElement('ucommons-audit-view')
export class UCommonsAuditViewElement extends UmbLitElement {
  @property({ attribute: false }) module!: AuditModule;

  @state() private _entries: AuditEntry[] = [];
  @state() private _total = 0;
  @state() private _page = 1;
  @state() private _status: 'loading' | 'ready' | 'failed' = 'loading';

  #lastLoad = 0;

  #term(key: string, ...args: number[]) {
    return commonTerm(this, this.module.terms, key, ...args);
  }

  override connectedCallback() {
    super.connectedCallback();
    this.#load();
  }

  async #load() {
    const load = ++this.#lastLoad;

    try {
      const skip = (this._page - 1) * PAGE_SIZE;
      const result = await createApi(this.module.api)<{ total: number; items: AuditEntry[] }>(
        this,
        'GET',
        `${this.module.path ?? 'audit'}?skip=${skip}&take=${PAGE_SIZE}`,
      );
      if (load !== this.#lastLoad) return;

      this._entries = result.items;
      this._total = result.total;
      this._status = 'ready';
    } catch {
      if (load === this.#lastLoad) this._status = 'failed';
    }
  }

  #onPage(event: Event) {
    this._page = (event.target as unknown as { current: number }).current;
    this.#load();
  }

  #fieldLabel(module: string, field: string) {
    return fieldTerm(this, this.module.terms, this.module.modules?.[module]?.section ?? this.module.terms, field);
  }

  #renderValue(value: unknown) {
    if (value === null || value === undefined || value === '' || (Array.isArray(value) && !value.length)) return '—';
    if (typeof value === 'boolean') return this.#term(value ? 'yes' : 'no');
    return html`<code>${Array.isArray(value) ? value.join(', ') : typeof value === 'object' ? JSON.stringify(value) : value}</code>`;
  }

  override render() {
    return html`
      <uui-box>
        <p>${findTerm(this, [`${this.module.terms}_auditIntro`])}</p>
        ${this.#renderContent()}
      </uui-box>
    `;
  }

  #renderContent() {
    if (this._status === 'loading') return html`<uui-loader-bar></uui-loader-bar>`;

    if (this._status === 'failed') {
      return html`
        <p role="alert">${this.#term('loadFailed')}</p>
        <uui-button look="secondary" label=${this.#term('retry')} @click=${() => this.#load()}></uui-button>
      `;
    }

    if (this._entries.length === 0) return html`<p id="empty">${this.#term('auditEmpty')}</p>`;

    const pages = Math.ceil(this._total / PAGE_SIZE);

    return html`
      <div id="table">
        <uui-table aria-label=${this.#term('auditChanges')}>
          <uui-table-head>
            ${['auditDate', 'auditUser', 'auditAction', 'auditElement', 'auditChanges'].map(
              (key) => html`<uui-table-head-cell>${this.#term(key)}</uui-table-head-cell>`,
            )}
          </uui-table-head>
          ${repeat(
            this._entries,
            (entry) => entry.id,
            (entry) => this.#renderEntry(entry),
          )}
        </uui-table>
      </div>
      ${pages > 1
        ? html`<uui-pagination .current=${this._page} .total=${pages} @change=${this.#onPage}></uui-pagination>`
        : nothing}
    `;
  }

  #renderEntry(entry: AuditEntry) {
    return html`
      <uui-table-row>
        <uui-table-cell>${this.localize.date(entry.changedUtc, { dateStyle: 'medium', timeStyle: 'medium' })}</uui-table-cell>
        <uui-table-cell>${entry.userName ?? this.#term('auditUnknownUser')}</uui-table-cell>
        <uui-table-cell>
          <uui-tag look="secondary" color=${COLORS[entry.action] ?? 'default'}>
            ${this.#term(`auditAction${entry.action}`)}
          </uui-tag>
        </uui-table-cell>
        <uui-table-cell>
          ${this.localize.string(this.module.modules?.[entry.module]?.title ?? entry.module)}
          ${entry.name ? html`<br /><strong>${entry.name}</strong>` : nothing}
        </uui-table-cell>
        <uui-table-cell>
          <details ?open=${entry.action === 'Update'}>
            <summary>${this.#term('auditFields', entry.changes.length)}</summary>
            <ul>
              ${entry.changes.map(
                (x) => html`<li>
                  ${this.#fieldLabel(entry.module, x.field)}:
                  ${entry.action === 'Update'
                    ? html`${this.#renderValue(x.oldValue)} → ${this.#renderValue(x.newValue)}`
                    : this.#renderValue(entry.action === 'Delete' ? x.oldValue : x.newValue)}
                </li>`,
              )}
            </ul>
          </details>
        </uui-table-cell>
      </uui-table-row>
    `;
  }

  static override styles = css`
    :host {
      display: block;
    }

    p {
      unicode-bidi: plaintext;
      text-align: left;
    }

    p:first-child {
      margin-top: 0;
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

    summary {
      cursor: pointer;
    }

    ul {
      margin: var(--uui-size-space-2) 0 0;
      padding-left: var(--uui-size-space-5);
    }

    code {
      overflow-wrap: anywhere;
    }

    uui-pagination {
      margin-top: var(--uui-size-space-5);
    }
  `;
}

export default UCommonsAuditViewElement;
