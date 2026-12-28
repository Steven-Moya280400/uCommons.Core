import { css, customElement, html, nothing, property, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import '../audit/audit-view.element.js';
import '../rules/rules-view.element.js';
import '../settings/settings-view.element.js';
import type { Page } from './section.js';

interface PageManifest {
  type: string;
  meta: { page: Page };
}

@customElement('ucommons-page')
export class UCommonsPageElement extends UmbLitElement {
  @property({ attribute: false }) manifest?: PageManifest;

  @state() private _custom?: HTMLElement;

  override willUpdate(changed: Map<PropertyKey, unknown>) {
    if (changed.has('manifest')) this.#loadCustom();
  }

  async #loadCustom() {
    const page = this.manifest?.meta.page;
    this._custom = undefined;
    if (!page?.tagName) return;

    await page.element?.();
    if (page === this.manifest?.meta.page) this._custom = document.createElement(page.tagName);
  }

  override render() {
    if (!this.manifest) return nothing;

    const { type, meta } = this.manifest;
    const content = this.#renderContent(meta.page);

    return type === 'dashboard'
      ? html`<div id="dashboard">${content}</div>`
      : html`<umb-body-layout headline=${this.localize.string(meta.page.headline ?? meta.page.label)}
          >${content}</umb-body-layout
        >`;
  }

  #renderContent(page: Page) {
    if (page.rules) return html`<ucommons-rules-view .module=${page.rules}></ucommons-rules-view>`;
    if (page.settings) return html`<ucommons-settings-view .module=${page.settings}></ucommons-settings-view>`;
    if (page.audit) return html`<ucommons-audit-view .module=${page.audit}></ucommons-audit-view>`;
    return this._custom ?? nothing;
  }

  static override styles = css`
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }

    #dashboard {
      padding: var(--uui-size-layout-1);
    }
  `;
}
