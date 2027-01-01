import type en from './en.js';

const it: typeof en = {
  uCommons: {
    create: 'Crea',
    edit: 'Modifica',
    delete: 'Elimina',
    deleteHeadline: 'Elimina',
    deleteContent: (name: string) => `Vuoi davvero eliminare “${name}”? L’operazione non può essere annullata.`,
    save: 'Salva',
    cancel: 'Annulla',
    saved: 'Le modifiche sono state salvate.',
    deleted: 'L’elemento è stato eliminato.',
    empty: 'Qui non c’è ancora nulla.',
    loadFailed: 'Impossibile caricare i dati.',
    retry: 'Riprova',
    enabled: 'Attivato',
    sortOrder: 'Ordine',
    sortOrderHelp: 'Il numero più basso va per primo. Lascia vuoto per metterlo alla fine.',
    yes: 'Sì',
    no: 'No',
    errorUnknown: 'Impossibile completare l’operazione. Riprova.',
    errorNotFound: 'L’elemento non esiste più.',
    errorConflict: 'Un’altra persona ha apportato modifiche. Ricaricale prima di salvare.',
    auditEmpty: 'Nessuno ha ancora modificato nulla.',
    auditDate: 'Data',
    auditUser: 'Utente',
    auditAction: 'Azione',
    auditElement: 'Elemento',
    auditChanges: 'Modifiche',
    auditFields: (count: number) => (count === 1 ? '1 campo' : `${count} campi`),
    auditActionCreate: 'Creato',
    auditActionUpdate: 'Modificato',
    auditActionDelete: 'Eliminato',
    auditUnknownUser: 'Utente non più esistente',
  },
};

export default it;
