import type { UmbLocalizationDictionary } from '@umbraco-cms/backoffice/localization-api';

const localization = (
  language: string,
  name: string,
  culture: string,
  js: () => Promise<{ default: UmbLocalizationDictionary }>,
): UmbExtensionManifest => ({
  type: 'localization',
  alias: `uCommons.Core.Localization.${language}`,
  name: `uCommons Core ${name}`,
  meta: { culture },
  js,
});

export const manifests: UmbExtensionManifest[] = [
  localization('Ar', 'Arabic', 'ar', () => import('./ar.js')),
  localization('Bs', 'Bosnian', 'bs', () => import('./bs.js')),
  localization('Cs', 'Czech', 'cs', () => import('./cs.js')),
  localization('Cy', 'Welsh', 'cy', () => import('./cy.js')),
  localization('Da', 'Danish', 'da', () => import('./da.js')),
  localization('De', 'German', 'de', () => import('./de.js')),
  localization('En', 'English', 'en', () => import('./en.js')),
  localization('EnUs', 'English (US)', 'en-us', () => import('./en.js')),
  localization('Es', 'Spanish', 'es', () => import('./es.js')),
  localization('Fr', 'French', 'fr', () => import('./fr.js')),
  localization('He', 'Hebrew', 'he', () => import('./he.js')),
  localization('Hr', 'Croatian', 'hr', () => import('./hr.js')),
  localization('It', 'Italian', 'it', () => import('./it.js')),
  localization('Ja', 'Japanese', 'ja', () => import('./ja.js')),
  localization('Ko', 'Korean', 'ko', () => import('./ko.js')),
  localization('Nb', 'Norwegian', 'nb', () => import('./nb.js')),
  localization('Nl', 'Dutch', 'nl', () => import('./nl.js')),
  localization('Pl', 'Polish', 'pl', () => import('./pl.js')),
  localization('Pt', 'Portuguese', 'pt', () => import('./pt.js')),
  localization('PtBr', 'Portuguese (Brazil)', 'pt-BR', () => import('./pt-BR.js')),
  localization('Ro', 'Romanian', 'ro', () => import('./ro.js')),
  localization('Ru', 'Russian', 'ru', () => import('./ru.js')),
  localization('Sv', 'Swedish', 'sv', () => import('./sv.js')),
  localization('Tr', 'Turkish', 'tr', () => import('./tr.js')),
  localization('Uk', 'Ukrainian', 'uk', () => import('./uk.js')),
  localization('Zh', 'Chinese (Simplified)', 'zh', () => import('./zh.js')),
  localization('ZhTw', 'Chinese (Traditional)', 'zh-TW', () => import('./zh-TW.js')),
];
