import type en from './en.js';

const ja: typeof en = {
  uCommons: {
    create: '作成',
    edit: '編集',
    delete: '削除',
    deleteHeadline: '削除',
    deleteContent: (name: string) => `「${name}」を削除してもよろしいですか？この操作は元に戻せません。`,
    save: '保存',
    cancel: 'キャンセル',
    saved: '変更を保存しました。',
    deleted: '削除しました。',
    empty: 'まだ何もありません。',
    loadFailed: 'データを読み込めませんでした。',
    retry: '再試行',
    enabled: '有効',
    sortOrder: '順序',
    sortOrderHelp: '番号が最も小さいものが最初になります。末尾に配置するには空欄にしてください。',
    yes: 'はい',
    no: 'いいえ',
    errorUnknown: '操作を完了できませんでした。もう一度お試しください。',
    errorNotFound: '既に存在しません。',
    errorConflict: '他のユーザーが変更を加えました。保存する前に読み込み直してください。',
    auditEmpty: 'まだ誰も変更していません。',
    auditDate: '日付',
    auditUser: 'ユーザー',
    auditAction: '操作',
    auditElement: '要素',
    auditChanges: '変更内容',
    auditFields: (count: number) => `${count} 個のフィールド`,
    auditActionCreate: '作成済み',
    auditActionUpdate: '変更済み',
    auditActionDelete: '削除済み',
    auditUnknownUser: '既に存在しないユーザー',
  },
};

export default ja;
