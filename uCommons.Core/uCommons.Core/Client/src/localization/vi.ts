import type en from './en.js';

const vi: typeof en = {
  uCommons: {
    create: 'Tạo',
    edit: 'Chỉnh sửa',
    delete: 'Xóa',
    deleteHeadline: 'Xóa',
    deleteContent: (name: string) => `Bạn có chắc muốn xóa “${name}” không? Không thể hoàn tác thao tác này.`,
    save: 'Lưu',
    cancel: 'Hủy',
    saved: 'Đã lưu các thay đổi.',
    deleted: 'Đã xóa mục.',
    empty: 'Chưa có gì ở đây.',
    loadFailed: 'Không thể tải dữ liệu.',
    retry: 'Thử lại',
    enabled: 'Đã bật',
    sortOrder: 'Thứ tự',
    sortOrderHelp: 'Số nhỏ nhất đứng trước. Để trống để đặt mục ở cuối.',
    yes: 'Có',
    no: 'Không',
    errorUnknown: 'Không thể hoàn tất thao tác. Hãy thử lại.',
    errorNotFound: 'Mục này không còn tồn tại.',
    errorConflict: 'Người khác đã thực hiện thay đổi. Hãy tải lại trước khi lưu.',
    auditEmpty: 'Chưa có ai thay đổi gì.',
    auditDate: 'Ngày',
    auditUser: 'Người dùng',
    auditAction: 'Hành động',
    auditElement: 'Phần tử',
    auditChanges: 'Thay đổi',
    auditFields: (count: number) => `${count} trường`,
    auditActionCreate: 'Đã tạo',
    auditActionUpdate: 'Đã thay đổi',
    auditActionDelete: 'Đã xóa',
    auditUnknownUser: 'Người dùng không còn tồn tại',
  },
};

export default vi;
