import type en from './en.js';

const da: typeof en = {
  uCommons: {
    create: 'Opret',
    edit: 'Rediger',
    delete: 'Slet',
    deleteHeadline: 'Slet',
    deleteContent: (name: string) => `Er du sikker på, at du vil slette “${name}”? Det kan ikke fortrydes.`,
    save: 'Gem',
    cancel: 'Annuller',
    saved: 'Ændringerne er gemt.',
    deleted: 'Elementet er slettet.',
    empty: 'Her er ikke noget endnu.',
    loadFailed: 'Dataene kunne ikke indlæses.',
    retry: 'Prøv igen',
    enabled: 'Aktiveret',
    sortOrder: 'Rækkefølge',
    sortOrderHelp: 'Det laveste tal kommer først. Lad feltet stå tomt for at placere elementet til sidst.',
    yes: 'Ja',
    no: 'Nej',
    errorUnknown: 'Handlingen kunne ikke gennemføres. Prøv igen.',
    errorNotFound: 'Elementet findes ikke længere.',
    errorConflict: 'En anden har foretaget ændringer. Indlæs dem igen, før du gemmer.',
    auditEmpty: 'Ingen har ændret noget endnu.',
    auditDate: 'Dato',
    auditUser: 'Bruger',
    auditAction: 'Handling',
    auditElement: 'Element',
    auditChanges: 'Ændringer',
    auditFields: (count: number) => (count === 1 ? '1 felt' : `${count} felter`),
    auditActionCreate: 'Oprettet',
    auditActionUpdate: 'Ændret',
    auditActionDelete: 'Slettet',
    auditUnknownUser: 'Bruger, der ikke længere findes',
  },
};

export default da;
