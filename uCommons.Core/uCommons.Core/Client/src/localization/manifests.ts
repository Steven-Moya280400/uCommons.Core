import type { ManifestTypes } from '@umbraco-cms/backoffice/extension-registry';
import type { UmbLocalizationDictionary } from '@umbraco-cms/backoffice/localization-api';

const localization = (
  language: string,
  name: string,
  culture: string,
  js: () => Promise<{ default: UmbLocalizationDictionary }>,
): ManifestTypes => ({
  type: 'localization',
  alias: `uCommons.Core.Localization.${language}`,
  name: `uCommons Core ${name}`,
  meta: { culture },
  js,
});

export const manifests: ManifestTypes[] = [
  localization('Bs', 'Bosnian', 'bs', () => import('./bs.js')),
  localization('Cs', 'Czech', 'cs-cz', () => import('./cs.js')),
  localization('Cy', 'Welsh', 'cy-gb', () => import('./cy.js')),
  localization('Da', 'Danish', 'da-dk', () => import('./da.js')),
  localization('De', 'German', 'de-de', () => import('./de.js')),
  localization('En', 'English', 'en', () => import('./en.js')),
  localization('EnUs', 'English (US)', 'en-us', () => import('./en.js')),
  localization('Es', 'Spanish', 'es', () => import('./es.js')),
  localization('Fr', 'French', 'fr-fr', () => import('./fr.js')),
  localization('He', 'Hebrew', 'he-il', () => import('./he.js')),
  localization('Hr', 'Croatian', 'hr-hr', () => import('./hr.js')),
  localization('It', 'Italian', 'it-it', () => import('./it.js')),
  localization('Ja', 'Japanese', 'ja-jp', () => import('./ja.js')),
  localization('Ko', 'Korean', 'ko-kr', () => import('./ko.js')),
  localization('Nb', 'Norwegian', 'nb-no', () => import('./nb.js')),
  localization('Nl', 'Dutch', 'nl-nl', () => import('./nl.js')),
  localization('Pl', 'Polish', 'pl-pl', () => import('./pl.js')),
  localization('PtBr', 'Portuguese (Brazil)', 'pt-br', () => import('./pt-BR.js')),
  localization('Ro', 'Romanian', 'ro-ro', () => import('./ro.js')),
  localization('Ru', 'Russian', 'ru-ru', () => import('./ru.js')),
  localization('Sv', 'Swedish', 'sv-se', () => import('./sv.js')),
  localization('Tr', 'Turkish', 'tr-tr', () => import('./tr.js')),
  localization('Uk', 'Ukrainian', 'uk-ua', () => import('./uk.js')),
  localization('Zh', 'Chinese (Simplified)', 'zh-cn', () => import('./zh.js')),
  localization('ZhTw', 'Chinese (Traditional)', 'zh-tw', () => import('./zh-TW.js')),
];
