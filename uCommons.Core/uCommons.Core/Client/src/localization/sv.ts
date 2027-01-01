import type en from './en.js';

const sv: typeof en = {
  uCommons: {
    create: 'Skapa',
    edit: 'Redigera',
    delete: 'Ta bort',
    deleteHeadline: 'Ta bort',
    deleteContent: (name: string) => `Vill du verkligen ta bort ”${name}”? Det går inte att ångra.`,
    save: 'Spara',
    cancel: 'Avbryt',
    saved: 'Ändringarna har sparats.',
    deleted: 'Objektet har tagits bort.',
    empty: 'Här finns inget ännu.',
    loadFailed: 'Det gick inte att läsa in data.',
    retry: 'Försök igen',
    enabled: 'Aktiverad',
    sortOrder: 'Ordning',
    sortOrderHelp: 'Det lägsta talet kommer först. Lämna tomt för att placera objektet sist.',
    yes: 'Ja',
    no: 'Nej',
    errorUnknown: 'Åtgärden kunde inte slutföras. Försök igen.',
    errorNotFound: 'Objektet finns inte längre.',
    errorConflict: 'Någon annan har gjort ändringar. Läs in dem igen innan du sparar.',
    auditEmpty: 'Ingen har ändrat något ännu.',
    auditDate: 'Datum',
    auditUser: 'Användare',
    auditAction: 'Åtgärd',
    auditElement: 'Element',
    auditChanges: 'Ändringar',
    auditFields: (count: number) => (count === 1 ? '1 fält' : `${count} fält`),
    auditActionCreate: 'Skapad',
    auditActionUpdate: 'Ändrad',
    auditActionDelete: 'Borttagen',
    auditUnknownUser: 'Användare som inte längre finns',
  },
};

export default sv;
