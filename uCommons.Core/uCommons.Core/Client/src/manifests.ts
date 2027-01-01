import type { ManifestTypes } from '@umbraco-cms/backoffice/extension-registry';
import { manifests as localization } from './localization/manifests.js';

export const manifests: ManifestTypes[] = [
  ...localization,
  {
    type: 'modal',
    alias: 'uCommons.Core.Modal.Rule',
    name: 'uCommons Core Rule Modal',
    element: () => import('./rules/rule-modal.element.js'),
  },
];
