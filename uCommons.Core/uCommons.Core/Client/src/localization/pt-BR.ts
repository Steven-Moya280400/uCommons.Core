import type en from './en.js';

const ptBr: typeof en = {
  uCommons: {
    create: 'Criar',
    edit: 'Editar',
    delete: 'Excluir',
    deleteHeadline: 'Excluir',
    deleteContent: (name: string) => `Tem certeza de que deseja excluir “${name}”? Esta ação não pode ser desfeita.`,
    save: 'Salvar',
    cancel: 'Cancelar',
    saved: 'As alterações foram salvas.',
    deleted: 'O item foi excluído.',
    empty: 'Ainda não há nada aqui.',
    loadFailed: 'Não foi possível carregar os dados.',
    retry: 'Tentar novamente',
    enabled: 'Ativado',
    sortOrder: 'Ordem',
    sortOrderHelp: 'O menor número vem primeiro. Deixe em branco para colocar o item no final.',
    yes: 'Sim',
    no: 'Não',
    errorUnknown: 'Não foi possível concluir a operação. Tente novamente.',
    errorNotFound: 'O item não existe mais.',
    errorConflict: 'Outra pessoa fez alterações. Carregue-as novamente antes de salvar.',
    auditEmpty: 'Ninguém alterou nada ainda.',
    auditDate: 'Data',
    auditUser: 'Usuário',
    auditAction: 'Ação',
    auditElement: 'Elemento',
    auditChanges: 'Alterações',
    auditFields: (count: number) => (count === 1 ? '1 campo' : `${count} campos`),
    auditActionCreate: 'Criado',
    auditActionUpdate: 'Alterado',
    auditActionDelete: 'Excluído',
    auditUnknownUser: 'Usuário que não existe mais',
  },
};

export default ptBr;
