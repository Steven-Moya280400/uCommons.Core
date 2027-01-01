import type en from './en.js';

const plural = new Intl.PluralRules('ro');

const fieldForms: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'câmp',
  few: 'câmpuri',
  other: 'de câmpuri',
};

const ro: typeof en = {
  uCommons: {
    create: 'Creare',
    edit: 'Editare',
    delete: 'Ștergere',
    deleteHeadline: 'Ștergere',
    deleteContent: (name: string) => `Sigur doriți să ștergeți „${name}”? Acțiunea nu poate fi anulată.`,
    save: 'Salvare',
    cancel: 'Anulare',
    saved: 'Modificările au fost salvate.',
    deleted: 'Elementul a fost șters.',
    empty: 'Încă nu există nimic aici.',
    loadFailed: 'Datele nu au putut fi încărcate.',
    retry: 'Încercați din nou',
    enabled: 'Activat',
    sortOrder: 'Ordine',
    sortOrderHelp: 'Numărul cel mai mic este primul. Lăsați câmpul gol pentru a pune elementul la sfârșit.',
    yes: 'Da',
    no: 'Nu',
    errorUnknown: 'Operațiunea nu a putut fi finalizată. Încercați din nou.',
    errorNotFound: 'Elementul nu mai există.',
    errorConflict: 'Altcineva a făcut modificări. Încărcați-le din nou înainte de a salva.',
    auditEmpty: 'Nimeni nu a modificat încă nimic.',
    auditDate: 'Dată',
    auditUser: 'Utilizator',
    auditAction: 'Acțiune',
    auditElement: 'Element',
    auditChanges: 'Modificări',
    auditFields: (count: number) => `${count} ${fieldForms[plural.select(count)] ?? fieldForms.other}`,
    auditActionCreate: 'Creat',
    auditActionUpdate: 'Modificat',
    auditActionDelete: 'Șters',
    auditUnknownUser: 'Utilizator care nu mai există',
  },
};

export default ro;
