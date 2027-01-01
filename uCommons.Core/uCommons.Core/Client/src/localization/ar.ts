import type en from './en.js';

const plural = new Intl.PluralRules('ar');

const fieldForms: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'حقل واحد',
  two: 'حقلان',
  few: 'حقول',
  many: 'حقلاً',
  other: 'حقل',
};

const ar: typeof en = {
  uCommons: {
    create: 'إنشاء',
    edit: 'تحرير',
    delete: 'حذف',
    deleteHeadline: 'حذف',
    deleteContent: (name: string) => `هل تريد بالتأكيد حذف «${name}»؟ لا يمكن التراجع عن ذلك.`,
    save: 'حفظ',
    cancel: 'إلغاء',
    saved: 'تم حفظ التغييرات.',
    deleted: 'تم حذف العنصر.',
    empty: 'لا يوجد شيء هنا بعد.',
    loadFailed: 'تعذر تحميل البيانات.',
    retry: 'إعادة المحاولة',
    enabled: 'مفعّل',
    sortOrder: 'الترتيب',
    sortOrderHelp: 'يأتي الرقم الأصغر أولاً. اتركه فارغًا لوضع العنصر في النهاية.',
    yes: 'نعم',
    no: 'لا',
    errorUnknown: 'تعذر إكمال العملية. حاول مرة أخرى.',
    errorNotFound: 'لم يعد العنصر موجودًا.',
    errorConflict: 'أجرى شخص آخر تغييرات. أعد تحميلها قبل الحفظ.',
    auditEmpty: 'لم يغيّر أحد أي شيء بعد.',
    auditDate: 'التاريخ',
    auditUser: 'المستخدم',
    auditAction: 'الإجراء',
    auditElement: 'العنصر',
    auditChanges: 'التغييرات',
    auditFields: (count: number) => `${count} ${fieldForms[plural.select(count)] ?? fieldForms.other}`,
    auditActionCreate: 'تم الإنشاء',
    auditActionUpdate: 'تم التغيير',
    auditActionDelete: 'تم الحذف',
    auditUnknownUser: 'مستخدم لم يعد موجودًا',
  },
};

export default ar;
