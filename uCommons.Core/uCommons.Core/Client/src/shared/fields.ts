import { css, html, nothing } from '@umbraco-cms/backoffice/external/lit';
import type { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { errorText } from './errors.js';
import { fieldTerm } from './terms.js';

export type Values = Record<string, unknown>;

export interface Field {
  name: string;
  type: 'text' | 'textarea' | 'number' | 'toggle' | 'select' | 'list' | 'checkboxes';
  help?: boolean;
  section?: string;
  placeholder?: string;
  options?: string[];
  literal?: boolean;
  scale?: number;
  empty?: number | null;
  visible?: (values: Values) => boolean;
}

export interface FieldError {
  code: string;
  field?: string;
}

export interface FieldsOptions {
  terms: string;
  section: string;
  fields: Field[];
  values: Values;
  error?: FieldError;
  onChange: (change: Values) => void;
}

export function renderFields(host: UmbLitElement, { terms, section, fields, values, error, onChange }: FieldsOptions) {
  return fields
    .filter((field) => field.visible?.(values) ?? true)
    .map((field) => {
      const area = field.section ?? section;
      const label = fieldTerm(host, terms, area, field.name);

      return html`
        <div class="field">
          <uui-label for=${field.name}>${label}</uui-label>
          ${field.help ? html`<small>${fieldTerm(host, terms, area, `${field.name}Help`)}</small>` : nothing}
          ${renderInput(host, `${area}_${field.name}`, label, field, values[field.name], (value) => onChange({ [field.name]: value }))}
          ${error?.field === field.name
            ? html`<span class="error" role="alert">${errorText(host, terms, error.code)}</span>`
            : nothing}
        </div>
      `;
    });
}

function renderInput(
  host: UmbLitElement,
  key: string,
  label: string,
  field: Field,
  value: unknown,
  onChange: (value: unknown) => void,
) {
  const text = (event: Event) => (event.target as HTMLInputElement).value;

  switch (field.type) {
    case 'toggle':
      return html`<uui-toggle
        id=${field.name}
        label=${label}
        .checked=${!!value}
        @change=${(e: Event) => onChange((e.target as HTMLInputElement).checked)}
        ><span></span
      ></uui-toggle>`;

    case 'select':
      return html`<uui-select
        id=${field.name}
        label=${label}
        .options=${field.options!.map((x) => ({
          name: field.literal ? x : host.localize.term(`${key}${x || 'Empty'}`),
          value: x,
          selected: x === (value ?? ''),
        }))}
        @change=${(e: Event) => onChange(text(e))}></uui-select>`;

    case 'number': {
      const scale = field.scale ?? 1;
      return html`<uui-input
        id=${field.name}
        type="number"
        min="0"
        label=${label}
        placeholder=${field.placeholder ?? ''}
        .value=${value || (value === 0 && field.empty !== 0) ? `${Number(value) / scale}` : ''}
        @input=${(e: Event) =>
          onChange(text(e) === '' ? (field.empty ?? null) : Math.trunc(Number(text(e)) * scale))}></uui-input>`;
    }

    case 'textarea':
      return html`<uui-textarea
        id=${field.name}
        label=${label}
        placeholder=${field.placeholder ?? ''}
        rows="3"
        auto-height
        .value=${(value as string) ?? ''}
        @input=${(e: Event) => onChange(text(e))}></uui-textarea>`;

    case 'list':
      return html`<uui-textarea
        id=${field.name}
        label=${label}
        placeholder=${field.placeholder ?? ''}
        rows="3"
        auto-height
        .value=${((value as string[]) ?? []).join('\n')}
        @input=${(e: Event) => onChange(text(e).split('\n'))}></uui-textarea>`;

    case 'checkboxes': {
      const options = field.options!;
      const selected = (value as string[]) ?? [];
      return html`<div class="checkboxes" id=${field.name}>
        ${options.map(
          (x) => html`<uui-checkbox
            label=${field.literal ? x : host.localize.term(`${key}${x}`)}
            .checked=${selected.includes(x)}
            @change=${(e: Event) => {
              const checked = (e.target as HTMLInputElement).checked;
              onChange(options.filter((y) => (y === x ? checked : selected.includes(y))));
            }}></uui-checkbox>`,
        )}
      </div>`;
    }

    default:
      return html`<uui-input
        id=${field.name}
        label=${label}
        placeholder=${field.placeholder ?? ''}
        .value=${(value as string) ?? ''}
        @input=${(e: Event) => onChange(text(e))}></uui-input>`;
  }
}

export const fieldStyles = css`
  .field {
    display: flex;
    flex-direction: column;
    gap: var(--uui-size-space-2);
    margin-bottom: var(--uui-size-space-6);
  }

  .field uui-toggle {
    align-self: flex-start;
  }

  .checkboxes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--uui-size-space-4);
  }

  p,
  small,
  .error {
    unicode-bidi: plaintext;
    text-align: left;
  }

  .error {
    color: var(--uui-color-danger-standalone, var(--uui-color-danger));
  }
`;
