import type { ManifestTypes } from '@umbraco-cms/backoffice/extension-registry';
import type { AuditModule } from '../audit/audit-module.js';
import type { RulesModule } from '../rules/rules-module.js';
import type { SettingsModule } from '../settings/settings-module.js';
import './page.element.js';

export interface Page {
  alias: string;
  label: string;
  icon: string;
  headline?: string;
  rules?: RulesModule;
  settings?: SettingsModule;
  audit?: AuditModule;
  element?: () => Promise<unknown>;
  tagName?: string;
}

export interface Section {
  alias: string;
  name: string;
  label: string;
  pathname: string;
  weight?: number;
  pages: Page[];
}

export function createSection({ alias, name, label, pathname, weight, pages }: Section): ManifestTypes[] {
  const menu = `${alias}.Menu`;
  const inSection = [{ alias: 'Umb.Condition.SectionAlias', match: alias }];
  const [first] = pages;

  const manifests = [
    {
      type: 'section',
      alias,
      name: `${name} Section`,
      weight: weight ?? 50,
      meta: { label, pathname },
      conditions: [{ alias: 'Umb.Condition.SectionUserPermission', match: alias }],
    },
    {
      type: 'dashboard',
      alias: `${alias}.Dashboard`,
      name: `${name} Dashboard`,
      elementName: 'ucommons-page',
      meta: { label: first.label, pathname: first.alias, page: first },
      conditions: inSection,
    },
    { type: 'menu', alias: menu, name: `${name} Menu` },
    {
      type: 'sectionSidebarApp',
      kind: 'menu',
      alias: `${alias}.SidebarMenu`,
      name: `${name} Sidebar Menu`,
      meta: { label: name, menu },
      conditions: inSection,
    },
    ...pages.flatMap((page, index) => {
      const entityType = `${pathname}-${page.alias}`;

      return [
        {
          type: 'menuItem',
          alias: `${alias}.MenuItem.${page.alias}`,
          name: `${name} ${page.alias} Menu Item`,
          weight: (pages.length - index) * 100,
          meta: { label: page.label, icon: page.icon, entityType, menus: [menu] },
        },
        {
          type: 'workspace',
          alias: `${alias}.Workspace.${page.alias}`,
          name: `${name} ${page.alias} Workspace`,
          elementName: 'ucommons-page',
          meta: { entityType, page },
        },
      ];
    }),
  ];

  return manifests as ManifestTypes[];
}
