import type en from './en.js';

const ko: typeof en = {
  uCommons: {
    create: '만들기',
    edit: '편집',
    delete: '삭제',
    deleteHeadline: '삭제',
    deleteContent: (name: string) => `“${name}”을(를) 삭제하시겠습니까? 이 작업은 취소할 수 없습니다.`,
    save: '저장',
    cancel: '취소',
    saved: '변경 사항을 저장했습니다.',
    deleted: '항목을 삭제했습니다.',
    empty: '아직 아무것도 없습니다.',
    loadFailed: '데이터를 불러올 수 없습니다.',
    retry: '다시 시도',
    enabled: '사용',
    sortOrder: '순서',
    sortOrderHelp: '가장 작은 숫자가 먼저 옵니다. 항목을 맨 끝에 두려면 비워 두세요.',
    yes: '예',
    no: '아니요',
    errorUnknown: '작업을 완료할 수 없습니다. 다시 시도하세요.',
    errorNotFound: '항목이 더 이상 존재하지 않습니다.',
    errorConflict: '다른 사용자가 변경했습니다. 저장하기 전에 다시 불러오세요.',
    auditEmpty: '아직 아무도 변경하지 않았습니다.',
    auditDate: '날짜',
    auditUser: '사용자',
    auditAction: '작업',
    auditElement: '요소',
    auditChanges: '변경 내용',
    auditFields: (count: number) => `필드 ${count}개`,
    auditActionCreate: '생성됨',
    auditActionUpdate: '변경됨',
    auditActionDelete: '삭제됨',
    auditUnknownUser: '더 이상 존재하지 않는 사용자',
  },
};

export default ko;
