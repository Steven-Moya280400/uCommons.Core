import type { ManifestTypes } from '@umbraco-cms/backoffice/extension-registry';

export const manifests: ManifestTypes[] = [
  {
    type: 'localization',
    alias: 'uCommons.Core.Localization.En',
    name: 'uCommons Core English',
    meta: { culture: 'en' },
    js: () => import('./localization/en.js'),
  },
  {
    type: 'localization',
    alias: 'uCommons.Core.Localization.EnUs',
    name: 'uCommons Core English (US)',
    meta: { culture: 'en-us' },
    js: () => import('./localization/en.js'),
  },
  {
    type: 'localization',
    alias: 'uCommons.Core.Localization.Es',
    name: 'uCommons Core Spanish',
    meta: { culture: 'es' },
    js: () => import('./localization/es.js'),
  },
  {
    type: 'modal',
    alias: 'uCommons.Core.Modal.Rule',
    name: 'uCommons Core Rule Modal',
    element: () => import('./rules/rule-modal.element.js'),
  },
];
