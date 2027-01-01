import type en from './en.js';

const tr: typeof en = {
  uCommons: {
    create: 'Oluştur',
    edit: 'Düzenle',
    delete: 'Sil',
    deleteHeadline: 'Sil',
    deleteContent: (name: string) => `“${name}” öğesini silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`,
    save: 'Kaydet',
    cancel: 'İptal',
    saved: 'Değişiklikler kaydedildi.',
    deleted: 'Öğe silindi.',
    empty: 'Burada henüz bir şey yok.',
    loadFailed: 'Veriler yüklenemedi.',
    retry: 'Yeniden dene',
    enabled: 'Etkin',
    sortOrder: 'Sıra',
    sortOrderHelp: 'En küçük sayı önce gelir. Öğeyi sona yerleştirmek için boş bırakın.',
    yes: 'Evet',
    no: 'Hayır',
    errorUnknown: 'İşlem tamamlanamadı. Yeniden deneyin.',
    errorNotFound: 'Öğe artık mevcut değil.',
    errorConflict: 'Başka biri değişiklik yaptı. Kaydetmeden önce verileri yeniden yükleyin.',
    auditEmpty: 'Henüz kimse bir şey değiştirmedi.',
    auditDate: 'Tarih',
    auditUser: 'Kullanıcı',
    auditAction: 'Eylem',
    auditElement: 'Öğe',
    auditChanges: 'Değişiklikler',
    auditFields: (count: number) => `${count} alan`,
    auditActionCreate: 'Oluşturuldu',
    auditActionUpdate: 'Değiştirildi',
    auditActionDelete: 'Silindi',
    auditUnknownUser: 'Artık mevcut olmayan kullanıcı',
  },
};

export default tr;
