import type en from './en.js';

const de: typeof en = {
  uCommons: {
    create: 'Erstellen',
    edit: 'Bearbeiten',
    delete: 'Löschen',
    deleteHeadline: 'Löschen',
    deleteContent: (name: string) =>
      `Möchten Sie „${name}“ wirklich löschen? Das kann nicht rückgängig gemacht werden.`,
    save: 'Speichern',
    cancel: 'Abbrechen',
    saved: 'Die Änderungen wurden gespeichert.',
    deleted: 'Der Eintrag wurde gelöscht.',
    empty: 'Hier ist noch nichts vorhanden.',
    loadFailed: 'Die Daten konnten nicht geladen werden.',
    retry: 'Erneut versuchen',
    enabled: 'Aktiviert',
    sortOrder: 'Reihenfolge',
    sortOrderHelp: 'Die niedrigste Zahl kommt zuerst. Leer lassen, um den Eintrag ans Ende zu setzen.',
    yes: 'Ja',
    no: 'Nein',
    errorUnknown: 'Der Vorgang konnte nicht abgeschlossen werden. Versuchen Sie es erneut.',
    errorNotFound: 'Der Eintrag existiert nicht mehr.',
    errorConflict: 'Jemand anderes hat Änderungen vorgenommen. Laden Sie die Daten vor dem Speichern neu.',
    auditEmpty: 'Bisher hat niemand etwas geändert.',
    auditDate: 'Datum',
    auditUser: 'Benutzer',
    auditAction: 'Aktion',
    auditElement: 'Element',
    auditChanges: 'Änderungen',
    auditFields: (count: number) => (count === 1 ? '1 Feld' : `${count} Felder`),
    auditActionCreate: 'Erstellt',
    auditActionUpdate: 'Geändert',
    auditActionDelete: 'Gelöscht',
    auditUnknownUser: 'Nicht mehr vorhandener Benutzer',
  },
};

export default de;
