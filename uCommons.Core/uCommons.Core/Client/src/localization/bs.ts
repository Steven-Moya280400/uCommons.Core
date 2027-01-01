import type en from './en.js';

const plural = new Intl.PluralRules('bs');

const fieldForms: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'polje',
  few: 'polja',
  other: 'polja',
};

const bs: typeof en = {
  uCommons: {
    create: 'Kreiraj',
    edit: 'Uredi',
    delete: 'Izbriši',
    deleteHeadline: 'Izbriši',
    deleteContent: (name: string) => `Jeste li sigurni da želite izbrisati „${name}”? To se ne može poništiti.`,
    save: 'Spremi',
    cancel: 'Odustani',
    saved: 'Promjene su spremljene.',
    deleted: 'Stavka je izbrisana.',
    empty: 'Ovdje još nema ničega.',
    loadFailed: 'Podatke nije bilo moguće učitati.',
    retry: 'Pokušaj ponovo',
    enabled: 'Omogućeno',
    sortOrder: 'Redoslijed',
    sortOrderHelp: 'Najmanji broj ide prvi. Ostavite prazno da biste stavku postavili na kraj.',
    yes: 'Da',
    no: 'Ne',
    errorUnknown: 'Radnju nije bilo moguće dovršiti. Pokušajte ponovo.',
    errorNotFound: 'Stavka više ne postoji.',
    errorConflict: 'Neko drugi je unio promjene. Ponovo ih učitajte prije spremanja.',
    auditEmpty: 'Još niko nije ništa promijenio.',
    auditDate: 'Datum',
    auditUser: 'Korisnik',
    auditAction: 'Radnja',
    auditElement: 'Element',
    auditChanges: 'Promjene',
    auditFields: (count: number) => `${count} ${fieldForms[plural.select(count)] ?? fieldForms.other}`,
    auditActionCreate: 'Kreirano',
    auditActionUpdate: 'Promijenjeno',
    auditActionDelete: 'Izbrisano',
    auditUnknownUser: 'Korisnik koji više ne postoji',
  },
};

export default bs;
