import type en from './en.js';

const plural = new Intl.PluralRules('cy');

const fieldForms: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'maes',
  two: 'faes',
  other: 'maes',
};

const cy: typeof en = {
  uCommons: {
    create: 'Creu',
    edit: 'Golygu',
    delete: 'Dileu',
    deleteHeadline: 'Dileu',
    deleteContent: (name: string) => `Ydych chi’n siŵr eich bod am ddileu “${name}”? Ni ellir dadwneud hyn.`,
    save: 'Cadw',
    cancel: 'Canslo',
    saved: 'Mae’r newidiadau wedi’u cadw.',
    deleted: 'Mae’r eitem wedi’i dileu.',
    empty: 'Does dim byd yma eto.',
    loadFailed: 'Ni ellid llwytho’r data.',
    retry: 'Ceisio eto',
    enabled: 'Wedi’i alluogi',
    sortOrder: 'Trefn',
    sortOrderHelp: 'Y rhif isaf sy’n dod gyntaf. Gadewch yn wag i roi’r eitem ar y diwedd.',
    yes: 'Ie',
    no: 'Na',
    errorUnknown: 'Ni ellid cwblhau’r weithred. Rhowch gynnig arall arni.',
    errorNotFound: 'Nid yw’r eitem yn bodoli mwyach.',
    errorConflict: 'Mae rhywun arall wedi gwneud newidiadau. Llwythwch nhw eto cyn cadw.',
    auditEmpty: 'Does neb wedi newid dim eto.',
    auditDate: 'Dyddiad',
    auditUser: 'Defnyddiwr',
    auditAction: 'Gweithred',
    auditElement: 'Elfen',
    auditChanges: 'Newidiadau',
    auditFields: (count: number) => `${count} ${fieldForms[plural.select(count)] ?? fieldForms.other}`,
    auditActionCreate: 'Crëwyd',
    auditActionUpdate: 'Newidiwyd',
    auditActionDelete: 'Dilëwyd',
    auditUnknownUser: 'Defnyddiwr nad yw’n bodoli mwyach',
  },
};

export default cy;
