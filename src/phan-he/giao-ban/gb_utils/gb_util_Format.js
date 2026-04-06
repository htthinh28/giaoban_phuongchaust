/**
 * UTILS: gb_util_Format
 * Vai trò: Chuẩn hóa hiển thị dữ liệu y tế và tài chính
 */

// Định dạng tiền tệ: 1000000 -> 1.000.000 đ
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

// Định dạng ngày giờ chuẩn Giao ban: DD/MM/YYYY HH:mm
export const formatFullDateTime = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return `${d.toLocaleDateString('vi-VN')} ${d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`;
};

// Rút gọn tên Khoa: Khoa Sản Phụ Khoa -> K. Sản
export const shortDeptName = (name) => {
  if (!name) return '';
  return name.replace('Khoa ', 'K. ');
};