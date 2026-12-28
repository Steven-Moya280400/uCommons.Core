import type en from './en.js';

const es: typeof en = {
  uCommons: {
    create: 'Crear',
    edit: 'Editar',
    delete: 'Eliminar',
    deleteHeadline: 'Eliminar',
    deleteContent: (name: string) => `¿Seguro que quieres eliminar «${name}»? No se puede deshacer.`,
    save: 'Guardar',
    cancel: 'Cancelar',
    saved: 'Los cambios se han guardado.',
    deleted: 'Se ha eliminado.',
    empty: 'Todavía no hay nada.',
    loadFailed: 'No se han podido cargar los datos.',
    retry: 'Reintentar',
    enabled: 'Activo',
    sortOrder: 'Orden',
    sortOrderHelp: 'El de menor número va primero. Déjalo vacío para ponerlo al final.',
    yes: 'Sí',
    no: 'No',
    errorUnknown: 'No se ha podido completar la operación. Inténtalo de nuevo.',
    errorNotFound: 'Ya no existe.',
    errorConflict: 'Otra persona ha hecho cambios. Vuelve a cargarlos antes de guardar.',
    auditEmpty: 'Nadie ha cambiado nada todavía.',
    auditDate: 'Fecha',
    auditUser: 'Usuario',
    auditAction: 'Acción',
    auditElement: 'Elemento',
    auditChanges: 'Cambios',
    auditFields: (count: number) => (count === 1 ? '1 campo' : `${count} campos`),
    auditActionCreate: 'Creado',
    auditActionUpdate: 'Cambiado',
    auditActionDelete: 'Eliminado',
    auditUnknownUser: 'Usuario que ya no existe',
  },
};

export default es;
