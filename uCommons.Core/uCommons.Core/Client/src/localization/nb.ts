import type en from './en.js';

const nb: typeof en = {
  uCommons: {
    create: 'Opprett',
    edit: 'Rediger',
    delete: 'Slett',
    deleteHeadline: 'Slett',
    deleteContent: (name: string) => `Er du sikker på at du vil slette «${name}»? Dette kan ikke angres.`,
    save: 'Lagre',
    cancel: 'Avbryt',
    saved: 'Endringene er lagret.',
    deleted: 'Elementet er slettet.',
    empty: 'Her er det ingenting ennå.',
    loadFailed: 'Dataene kunne ikke lastes inn.',
    retry: 'Prøv igjen',
    enabled: 'Aktivert',
    sortOrder: 'Rekkefølge',
    sortOrderHelp: 'Det laveste tallet kommer først. La feltet stå tomt for å plassere elementet til slutt.',
    yes: 'Ja',
    no: 'Nei',
    errorUnknown: 'Handlingen kunne ikke fullføres. Prøv igjen.',
    errorNotFound: 'Elementet finnes ikke lenger.',
    errorConflict: 'Noen andre har gjort endringer. Last dem inn på nytt før du lagrer.',
    auditEmpty: 'Ingen har endret noe ennå.',
    auditDate: 'Dato',
    auditUser: 'Bruker',
    auditAction: 'Handling',
    auditElement: 'Element',
    auditChanges: 'Endringer',
    auditFields: (count: number) => (count === 1 ? '1 felt' : `${count} felt`),
    auditActionCreate: 'Opprettet',
    auditActionUpdate: 'Endret',
    auditActionDelete: 'Slettet',
    auditUnknownUser: 'Bruker som ikke lenger finnes',
  },
};

export default nb;
