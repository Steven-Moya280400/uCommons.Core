import type en from './en.js';

const plural = new Intl.PluralRules('cs');

const fieldForms: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'pole',
  few: 'pole',
  many: 'pole',
  other: 'polí',
};

const cs: typeof en = {
  uCommons: {
    create: 'Vytvořit',
    edit: 'Upravit',
    delete: 'Odstranit',
    deleteHeadline: 'Odstranit',
    deleteContent: (name: string) => `Opravdu chcete odstranit „${name}“? Tuto akci nelze vrátit zpět.`,
    save: 'Uložit',
    cancel: 'Zrušit',
    saved: 'Změny byly uloženy.',
    deleted: 'Položka byla odstraněna.',
    empty: 'Zatím tu nic není.',
    loadFailed: 'Data se nepodařilo načíst.',
    retry: 'Zkusit znovu',
    enabled: 'Povoleno',
    sortOrder: 'Pořadí',
    sortOrderHelp: 'Nejnižší číslo je první. Ponechte prázdné, chcete-li položku umístit na konec.',
    yes: 'Ano',
    no: 'Ne',
    errorUnknown: 'Operaci se nepodařilo dokončit. Zkuste to znovu.',
    errorNotFound: 'Položka již neexistuje.',
    errorConflict: 'Někdo jiný provedl změny. Před uložením je znovu načtěte.',
    auditEmpty: 'Zatím nikdo nic nezměnil.',
    auditDate: 'Datum',
    auditUser: 'Uživatel',
    auditAction: 'Akce',
    auditElement: 'Prvek',
    auditChanges: 'Změny',
    auditFields: (count: number) => `${count} ${fieldForms[plural.select(count)] ?? fieldForms.other}`,
    auditActionCreate: 'Vytvořeno',
    auditActionUpdate: 'Změněno',
    auditActionDelete: 'Odstraněno',
    auditUnknownUser: 'Uživatel, který již neexistuje',
  },
};

export default cs;
