import type en from './en.js';

const zh: typeof en = {
  uCommons: {
    create: '创建',
    edit: '编辑',
    delete: '删除',
    deleteHeadline: '删除',
    deleteContent: (name: string) => `确定要删除“${name}”吗？此操作无法撤消。`,
    save: '保存',
    cancel: '取消',
    saved: '更改已保存。',
    deleted: '已删除。',
    empty: '这里还没有内容。',
    loadFailed: '无法加载数据。',
    retry: '重试',
    enabled: '已启用',
    sortOrder: '顺序',
    sortOrderHelp: '数字最小的排在最前。留空则排在最后。',
    yes: '是',
    no: '否',
    errorUnknown: '操作未能完成。请重试。',
    errorNotFound: '该项已不存在。',
    errorConflict: '其他人进行了更改。请在保存前重新加载。',
    auditEmpty: '尚无任何更改。',
    auditDate: '日期',
    auditUser: '用户',
    auditAction: '操作',
    auditElement: '元素',
    auditChanges: '更改',
    auditFields: (count: number) => `${count} 个字段`,
    auditActionCreate: '已创建',
    auditActionUpdate: '已更改',
    auditActionDelete: '已删除',
    auditUnknownUser: '已不存在的用户',
  },
};

export default zh;
