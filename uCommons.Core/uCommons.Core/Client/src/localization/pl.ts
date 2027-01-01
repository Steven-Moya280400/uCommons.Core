import type en from './en.js';

const plural = new Intl.PluralRules('pl');

const fieldForms: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'pole',
  few: 'pola',
  many: 'pól',
  other: 'pola',
};

const pl: typeof en = {
  uCommons: {
    create: 'Utwórz',
    edit: 'Edytuj',
    delete: 'Usuń',
    deleteHeadline: 'Usuń',
    deleteContent: (name: string) => `Czy na pewno chcesz usunąć „${name}”? Tej operacji nie można cofnąć.`,
    save: 'Zapisz',
    cancel: 'Anuluj',
    saved: 'Zmiany zostały zapisane.',
    deleted: 'Element został usunięty.',
    empty: 'Nic tu jeszcze nie ma.',
    loadFailed: 'Nie udało się wczytać danych.',
    retry: 'Spróbuj ponownie',
    enabled: 'Włączone',
    sortOrder: 'Kolejność',
    sortOrderHelp: 'Najniższa liczba jest pierwsza. Pozostaw puste, aby umieścić element na końcu.',
    yes: 'Tak',
    no: 'Nie',
    errorUnknown: 'Nie udało się wykonać operacji. Spróbuj ponownie.',
    errorNotFound: 'Element już nie istnieje.',
    errorConflict: 'Ktoś inny wprowadził zmiany. Wczytaj je ponownie przed zapisaniem.',
    auditEmpty: 'Nikt jeszcze niczego nie zmienił.',
    auditDate: 'Data',
    auditUser: 'Użytkownik',
    auditAction: 'Akcja',
    auditElement: 'Element',
    auditChanges: 'Zmiany',
    auditFields: (count: number) => `${count} ${fieldForms[plural.select(count)] ?? fieldForms.other}`,
    auditActionCreate: 'Utworzono',
    auditActionUpdate: 'Zmieniono',
    auditActionDelete: 'Usunięto',
    auditUnknownUser: 'Użytkownik, który już nie istnieje',
  },
};

export default pl;
