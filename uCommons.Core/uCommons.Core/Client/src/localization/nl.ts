import type en from './en.js';

const nl: typeof en = {
  uCommons: {
    create: 'Aanmaken',
    edit: 'Bewerken',
    delete: 'Verwijderen',
    deleteHeadline: 'Verwijderen',
    deleteContent: (name: string) =>
      `Weet je zeker dat je “${name}” wilt verwijderen? Dit kan niet ongedaan worden gemaakt.`,
    save: 'Opslaan',
    cancel: 'Annuleren',
    saved: 'De wijzigingen zijn opgeslagen.',
    deleted: 'Het item is verwijderd.',
    empty: 'Hier is nog niets.',
    loadFailed: 'De gegevens konden niet worden geladen.',
    retry: 'Opnieuw proberen',
    enabled: 'Ingeschakeld',
    sortOrder: 'Volgorde',
    sortOrderHelp: 'Het laagste nummer gaat eerst. Laat leeg om het item achteraan te plaatsen.',
    yes: 'Ja',
    no: 'Nee',
    errorUnknown: 'De bewerking kon niet worden voltooid. Probeer het opnieuw.',
    errorNotFound: 'Het item bestaat niet meer.',
    errorConflict: 'Iemand anders heeft wijzigingen aangebracht. Laad ze opnieuw voordat je opslaat.',
    auditEmpty: 'Nog niemand heeft iets gewijzigd.',
    auditDate: 'Datum',
    auditUser: 'Gebruiker',
    auditAction: 'Actie',
    auditElement: 'Element',
    auditChanges: 'Wijzigingen',
    auditFields: (count: number) => (count === 1 ? '1 veld' : `${count} velden`),
    auditActionCreate: 'Aangemaakt',
    auditActionUpdate: 'Gewijzigd',
    auditActionDelete: 'Verwijderd',
    auditUnknownUser: 'Gebruiker die niet meer bestaat',
  },
};

export default nl;
