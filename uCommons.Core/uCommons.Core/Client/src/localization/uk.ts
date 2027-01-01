import type en from './en.js';

const plural = new Intl.PluralRules('uk');

const fieldForms: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'поле',
  few: 'поля',
  many: 'полів',
  other: 'поля',
};

const uk: typeof en = {
  uCommons: {
    create: 'Створити',
    edit: 'Редагувати',
    delete: 'Видалити',
    deleteHeadline: 'Видалити',
    deleteContent: (name: string) => `Видалити «${name}»? Цю дію не можна скасувати.`,
    save: 'Зберегти',
    cancel: 'Скасувати',
    saved: 'Зміни збережено.',
    deleted: 'Елемент видалено.',
    empty: 'Тут ще нічого немає.',
    loadFailed: 'Не вдалося завантажити дані.',
    retry: 'Спробувати знову',
    enabled: 'Увімкнено',
    sortOrder: 'Порядок',
    sortOrderHelp: 'Найменше число йде першим. Залиште поле порожнім, щоб розмістити елемент у кінці.',
    yes: 'Так',
    no: 'Ні',
    errorUnknown: 'Не вдалося виконати операцію. Спробуйте ще раз.',
    errorNotFound: 'Елемент більше не існує.',
    errorConflict: 'Хтось інший вніс зміни. Завантажте їх знову, перш ніж зберігати.',
    auditEmpty: 'Ще ніхто нічого не змінював.',
    auditDate: 'Дата',
    auditUser: 'Користувач',
    auditAction: 'Дія',
    auditElement: 'Елемент',
    auditChanges: 'Зміни',
    auditFields: (count: number) => `${count} ${fieldForms[plural.select(count)] ?? fieldForms.other}`,
    auditActionCreate: 'Створено',
    auditActionUpdate: 'Змінено',
    auditActionDelete: 'Видалено',
    auditUnknownUser: 'Користувач, якого більше немає',
  },
};

export default uk;
