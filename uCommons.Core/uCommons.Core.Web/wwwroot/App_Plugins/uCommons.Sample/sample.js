import { createSection } from '@ucommons/core';

const api = 'ucommons-sample/api/v1';
const terms = 'uSample';

export const manifests = [
  {
    type: 'localization',
    alias: 'uCommons.Sample.Localization.En',
    name: 'uCommons Sample English',
    meta: { culture: 'en' },
    js: () => import('./en.js'),
  },
  ...createSection({
    alias: 'uCommons.Section.Sample',
    name: 'uCommons Sample',
    label: '#uSample_section',
    pathname: 'ucommons-sample',
    pages: [
      {
        alias: 'rules',
        label: '#uSampleRules_menu',
        icon: 'icon-list',
        rules: {
          api,
          path: 'rules',
          terms,
          section: 'uSampleRules',
          columns: ['title', 'sortOrder'],
          toggle: 'enabled',
          fields: [
            { name: 'title', type: 'text', help: true },
            { name: 'sortOrder', type: 'number', help: true, empty: 0 },
            { name: 'enabled', type: 'toggle' },
          ],
          defaults: { title: '', sortOrder: 0, enabled: true },
        },
      },
      {
        alias: 'settings',
        label: '#uSampleSettings_menu',
        icon: 'icon-settings',
        settings: {
          api,
          terms,
          section: 'uSampleSettings',
          groups: [
            {
              name: 'groupMain',
              fields: [
                { name: 'enabled', type: 'toggle' },
                { name: 'limit', type: 'number', empty: 0 },
                { name: 'tags', type: 'list', help: true },
              ],
            },
          ],
        },
      },
      {
        alias: 'history',
        label: '#uSampleAudit_menu',
        icon: 'icon-notepad',
        audit: {
          api,
          terms,
          modules: {
            Samples: { section: 'uSampleRules', title: '#uSampleRules_menu' },
            General: { section: 'uSampleSettings', title: '#uSampleSettings_menu' },
          },
        },
      },
    ],
  }),
];
