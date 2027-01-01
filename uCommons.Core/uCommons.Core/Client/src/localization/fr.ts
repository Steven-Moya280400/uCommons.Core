import type en from './en.js';

const fr: typeof en = {
  uCommons: {
    create: 'Créer',
    edit: 'Modifier',
    delete: 'Supprimer',
    deleteHeadline: 'Supprimer',
    deleteContent: (name: string) => `Voulez-vous vraiment supprimer « ${name} » ? Cette action est irréversible.`,
    save: 'Enregistrer',
    cancel: 'Annuler',
    saved: 'Les modifications ont été enregistrées.',
    deleted: 'L’élément a été supprimé.',
    empty: 'Il n’y a encore rien ici.',
    loadFailed: 'Les données n’ont pas pu être chargées.',
    retry: 'Réessayer',
    enabled: 'Activé',
    sortOrder: 'Ordre',
    sortOrderHelp: 'Le plus petit nombre passe en premier. Laissez vide pour placer l’élément à la fin.',
    yes: 'Oui',
    no: 'Non',
    errorUnknown: 'L’opération n’a pas pu être effectuée. Réessayez.',
    errorNotFound: 'L’élément n’existe plus.',
    errorConflict: 'Une autre personne a fait des modifications. Rechargez-les avant d’enregistrer.',
    auditEmpty: 'Personne n’a encore rien modifié.',
    auditDate: 'Date',
    auditUser: 'Utilisateur',
    auditAction: 'Action',
    auditElement: 'Élément',
    auditChanges: 'Modifications',
    auditFields: (count: number) => (count === 1 ? '1 champ' : `${count} champs`),
    auditActionCreate: 'Créé',
    auditActionUpdate: 'Modifié',
    auditActionDelete: 'Supprimé',
    auditUnknownUser: 'Utilisateur qui n’existe plus',
  },
};

export default fr;
