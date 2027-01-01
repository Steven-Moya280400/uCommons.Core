import type en from './en.js';

const pt: typeof en = {
  uCommons: {
    create: 'Criar',
    edit: 'Editar',
    delete: 'Eliminar',
    deleteHeadline: 'Eliminar',
    deleteContent: (name: string) =>
      `Tem a certeza de que pretende eliminar «${name}»? Esta ação não pode ser anulada.`,
    save: 'Guardar',
    cancel: 'Cancelar',
    saved: 'As alterações foram guardadas.',
    deleted: 'O item foi eliminado.',
    empty: 'Ainda não há nada aqui.',
    loadFailed: 'Não foi possível carregar os dados.',
    retry: 'Tentar novamente',
    enabled: 'Ativado',
    sortOrder: 'Ordem',
    sortOrderHelp: 'O número mais baixo vem primeiro. Deixe vazio para colocar o item no fim.',
    yes: 'Sim',
    no: 'Não',
    errorUnknown: 'Não foi possível concluir a operação. Tente novamente.',
    errorNotFound: 'O item já não existe.',
    errorConflict: 'Outra pessoa fez alterações. Carregue-as novamente antes de guardar.',
    auditEmpty: 'Ainda ninguém alterou nada.',
    auditDate: 'Data',
    auditUser: 'Utilizador',
    auditAction: 'Ação',
    auditElement: 'Elemento',
    auditChanges: 'Alterações',
    auditFields: (count: number) => (count === 1 ? '1 campo' : `${count} campos`),
    auditActionCreate: 'Criado',
    auditActionUpdate: 'Alterado',
    auditActionDelete: 'Eliminado',
    auditUnknownUser: 'Utilizador que já não existe',
  },
};

export default pt;
