import type { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { ApiError } from './api.js';
import type { FieldError } from './fields.js';
import { findTerm } from './terms.js';

export function toFieldError(error: unknown): FieldError {
  return error instanceof ApiError
    ? { code: error.operationStatus || 'Unknown', field: error.field }
    : { code: 'Unknown' };
}

export function errorText(host: UmbLitElement, terms: string, code: string) {
  return findTerm(host, [`${terms}_error${code}`, `uCommons_error${code}`, 'uCommons_errorUnknown']) ?? code;
}
