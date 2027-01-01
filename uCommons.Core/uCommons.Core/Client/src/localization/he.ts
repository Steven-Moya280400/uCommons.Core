import type en from './en.js';

const he: typeof en = {
  uCommons: {
    create: 'יצירה',
    edit: 'עריכה',
    delete: 'מחיקה',
    deleteHeadline: 'מחיקה',
    deleteContent: (name: string) => `האם למחוק את ”${name}“? לא ניתן לבטל פעולה זו.`,
    save: 'שמירה',
    cancel: 'ביטול',
    saved: 'השינויים נשמרו.',
    deleted: 'הפריט נמחק.',
    empty: 'אין כאן עדיין דבר.',
    loadFailed: 'לא ניתן היה לטעון את הנתונים.',
    retry: 'ניסיון חוזר',
    enabled: 'מופעל',
    sortOrder: 'סדר',
    sortOrderHelp: 'המספר הנמוך ביותר מופיע ראשון. יש להשאיר ריק כדי להציב את הפריט בסוף.',
    yes: 'כן',
    no: 'לא',
    errorUnknown: 'לא ניתן היה להשלים את הפעולה. יש לנסות שוב.',
    errorNotFound: 'הפריט אינו קיים עוד.',
    errorConflict: 'מישהו אחר ביצע שינויים. יש לטעון אותם מחדש לפני השמירה.',
    auditEmpty: 'איש עדיין לא שינה דבר.',
    auditDate: 'תאריך',
    auditUser: 'משתמש',
    auditAction: 'פעולה',
    auditElement: 'רכיב',
    auditChanges: 'שינויים',
    auditFields: (count: number) => (count === 1 ? 'שדה אחד' : `${count} שדות`),
    auditActionCreate: 'נוצר',
    auditActionUpdate: 'שונה',
    auditActionDelete: 'נמחק',
    auditUnknownUser: 'משתמש שאינו קיים עוד',
  },
};

export default he;
