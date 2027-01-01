import type en from './en.js';

const zhTw: typeof en = {
  uCommons: {
    create: '建立',
    edit: '編輯',
    delete: '刪除',
    deleteHeadline: '刪除',
    deleteContent: (name: string) => `確定要刪除「${name}」嗎？此動作無法復原。`,
    save: '儲存',
    cancel: '取消',
    saved: '變更已儲存。',
    deleted: '已刪除。',
    empty: '這裡還沒有內容。',
    loadFailed: '無法載入資料。',
    retry: '重試',
    enabled: '已啟用',
    sortOrder: '順序',
    sortOrderHelp: '數字最小的排在最前面。留空則排在最後。',
    yes: '是',
    no: '否',
    errorUnknown: '作業未能完成。請再試一次。',
    errorNotFound: '該項目已不存在。',
    errorConflict: '其他人進行了變更。請在儲存前重新載入。',
    auditEmpty: '尚無任何變更。',
    auditDate: '日期',
    auditUser: '使用者',
    auditAction: '動作',
    auditElement: '元素',
    auditChanges: '變更',
    auditFields: (count: number) => `${count} 個欄位`,
    auditActionCreate: '已建立',
    auditActionUpdate: '已變更',
    auditActionDelete: '已刪除',
    auditUnknownUser: '已不存在的使用者',
  },
};

export default zhTw;
