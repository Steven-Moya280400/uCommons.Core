import type en from './en.js';

const plural = new Intl.PluralRules('ru');

const fieldForms: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'поле',
  few: 'поля',
  many: 'полей',
  other: 'поля',
};

const ru: typeof en = {
  uCommons: {
    create: 'Создать',
    edit: 'Изменить',
    delete: 'Удалить',
    deleteHeadline: 'Удалить',
    deleteContent: (name: string) => `Удалить «${name}»? Это действие нельзя отменить.`,
    save: 'Сохранить',
    cancel: 'Отмена',
    saved: 'Изменения сохранены.',
    deleted: 'Элемент удалён.',
    empty: 'Здесь пока ничего нет.',
    loadFailed: 'Не удалось загрузить данные.',
    retry: 'Повторить',
    enabled: 'Включено',
    sortOrder: 'Порядок',
    sortOrderHelp: 'Наименьшее число идёт первым. Оставьте поле пустым, чтобы поместить элемент в конец.',
    yes: 'Да',
    no: 'Нет',
    errorUnknown: 'Не удалось выполнить операцию. Повторите попытку.',
    errorNotFound: 'Элемент больше не существует.',
    errorConflict: 'Кто-то другой внёс изменения. Загрузите их заново перед сохранением.',
    auditEmpty: 'Пока никто ничего не менял.',
    auditDate: 'Дата',
    auditUser: 'Пользователь',
    auditAction: 'Действие',
    auditElement: 'Элемент',
    auditChanges: 'Изменения',
    auditFields: (count: number) => `${count} ${fieldForms[plural.select(count)] ?? fieldForms.other}`,
    auditActionCreate: 'Создано',
    auditActionUpdate: 'Изменено',
    auditActionDelete: 'Удалено',
    auditUnknownUser: 'Пользователь, которого больше нет',
  },
};

export default ru;
