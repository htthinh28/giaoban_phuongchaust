/**
 * FILE: gb_hook_PhanQuyen.js
 * SỬA LỖI #2: Typo `edit: true` → `canEdit: true`
 * Lỗi cũ khiến permissions.canEdit luôn là undefined,
 * dẫn đến mọi user đều không có quyền chỉnh sửa dù là Admin.
 */

import { useState, useEffect } from 'react';

// Ma trận phân quyền — dễ mở rộng thêm vai trò sau này
const PERMISSION_MATRIX = {
  // Format: userId → { canView, canEdit, canPrint, isAdmin }
  'BS0106': { canView: true, canEdit: true, canPrint: true, isAdmin: true },  // BS. Hồ Tấn Thịnh
  'DEFAULT': { canView: true, canEdit: false, canPrint: true, isAdmin: false } // Mặc định các user khác
};

/**
 * Hook: useGBPhanQuyen
 * @param {string} userId - Mã nhân viên (ví dụ: 'BS0106')
 * @returns {{ canView, canEdit, canPrint, isAdmin }}
 */
export const useGBPhanQuyen = (userId) => {
  const [permissions, setPermissions] = useState({
    canView: false,
    canEdit: false,   // ✅ Đã sửa: khởi tạo đúng tên key
    canPrint: false,
    isAdmin: false
  });

  useEffect(() => {
    if (!userId) return;

    // Tra cứu quyền từ ma trận, fallback về DEFAULT nếu không tìm thấy
    const perms = PERMISSION_MATRIX[userId] ?? PERMISSION_MATRIX['DEFAULT'];
    setPermissions(perms); // ✅ Object trả về đã có đủ 4 key canView/canEdit/canPrint/isAdmin
  }, [userId]);

  return permissions;
};