/**
 * FILE: phan-quyen-nguoi-dung.js
 *
 * SỬA LỖI #9 — PHÂN QUYỀN THIẾU MODULE 'giao-ban':
 * ─────────────────────────────────────────────────────────────────────────
 * VẤN ĐỀ CŨ:
 *   Không có role nào trong QUYEN_TRUY_CAP chứa key 'giao-ban'.
 *   → kiemTraQuyen(chucVu, 'giao-ban') luôn trả về false/undefined
 *   → Toàn bộ module Giao Ban bị chặn với mọi user dù đã đăng nhập.
 *
 * GIẢI PHÁP:
 *   1. Thêm 'giao-ban' vào tất cả role phù hợp.
 *   2. Chuẩn hóa module ID khớp với PHAN_HE_HE_THONG trong hang-so-he-thong.js
 *      (vd: 'quan-tri' → 'quan-tri-he-thong', 'ke-hoach' → 'quan-ly-ke-hoach-tong-hop')
 *   3. Thêm role DIEU_DUONG_TRUONG cho trưởng khoa điều dưỡng.
 *   4. Xuất thêm hàm layDanhSachModule(chucVu) để UI render menu đúng.
 * ─────────────────────────────────────────────────────────────────────────
 */

// ── DANH SÁCH MODULE ID (Khớp với PHAN_HE_HE_THONG trong hang-so-he-thong.js) ──
export const MODULE_IDS = {
  CHAT_LUONG:      'quan-ly-chat-luong',
  DIEU_DUONG:      'quan-ly-dieu-duong',
  KE_HOACH:        'quan-ly-ke-hoach-tong-hop',
  NHAN_SU:         'quan-ly-hanh-chinh-nhan-su',
  DINH_DUONG:      'cdss-dinh-duong',
  TIEP_NHAN:       'tiep-nhan-va-quan-ly-khach-hang',
  CONG_THONG_TIN:  'cong-thong-tin-khach-hang',
  QUAN_TRI:        'quan-tri-he-thong',
  GIAO_BAN:        'giao-ban',        // ✅ Đã thêm
  KPI:             'quan-ly-kpis'
};

// ── MA TRẬN PHÂN QUYỀN ──────────────────────────────────────────────────────
export const QUYEN_TRUY_CAP = {
  // Bác sĩ lâm sàng: xem chất lượng, kế hoạch, dinh dưỡng và giao ban
  BAC_SI: [
    MODULE_IDS.CHAT_LUONG,
    MODULE_IDS.KE_HOACH,
    MODULE_IDS.DINH_DUONG,
    MODULE_IDS.GIAO_BAN,   // ✅ Thêm giao-ban
  ],

  // Điều dưỡng viên: điều dưỡng, chất lượng, tiếp nhận, giao ban
  DIEU_DUONG: [
    MODULE_IDS.DIEU_DUONG,
    MODULE_IDS.CHAT_LUONG,
    MODULE_IDS.TIEP_NHAN,
    MODULE_IDS.GIAO_BAN,   // ✅ Thêm giao-ban
  ],

  // Điều dưỡng trưởng: thêm KPI và kế hoạch so với điều dưỡng viên
  DIEU_DUONG_TRUONG: [
    MODULE_IDS.DIEU_DUONG,
    MODULE_IDS.CHAT_LUONG,
    MODULE_IDS.TIEP_NHAN,
    MODULE_IDS.KE_HOACH,
    MODULE_IDS.KPI,
    MODULE_IDS.GIAO_BAN,   // ✅ Thêm giao-ban
  ],

  // Quản lý: chất lượng, kế hoạch, nhân sự, quản trị, KPI, giao ban
  QUAN_LY: [
    MODULE_IDS.CHAT_LUONG,
    MODULE_IDS.KE_HOACH,
    MODULE_IDS.NHAN_SU,
    MODULE_IDS.QUAN_TRI,
    MODULE_IDS.KPI,
    MODULE_IDS.GIAO_BAN,   // ✅ Thêm giao-ban
  ],

  // Ban Giám Đốc: tất cả module trừ quản trị hệ thống kỹ thuật
  BGD: [
    MODULE_IDS.CHAT_LUONG,
    MODULE_IDS.DIEU_DUONG,
    MODULE_IDS.KE_HOACH,
    MODULE_IDS.NHAN_SU,
    MODULE_IDS.DINH_DUONG,
    MODULE_IDS.TIEP_NHAN,
    MODULE_IDS.KPI,
    MODULE_IDS.GIAO_BAN,
  ],

  // Admin kỹ thuật: full quyền
  ADMIN: ['all']
};

// ── HÀM KIỂM TRA QUYỀN ──────────────────────────────────────────────────────
/**
 * Kiểm tra user có quyền truy cập module không.
 * @param {string} chucVu  - Vai trò (BAC_SI, DIEU_DUONG, QUAN_LY, ADMIN...)
 * @param {string} moduleID - ID module (dùng MODULE_IDS hoặc string trực tiếp)
 * @returns {boolean}
 */
export const kiemTraQuyen = (chucVu, moduleID) => {
  if (!chucVu || !moduleID) return false;
  const ds = QUYEN_TRUY_CAP[chucVu];
  if (!ds) return false;
  if (ds.includes('all')) return true;
  return ds.includes(moduleID);
};

/**
 * Lấy danh sách module ID mà user được phép truy cập.
 * Dùng để filter menu sidebar theo role.
 * @param {string} chucVu
 * @returns {string[]}
 */
export const layDanhSachModule = (chucVu) => {
  if (!chucVu) return [];
  const ds = QUYEN_TRUY_CAP[chucVu];
  if (!ds) return [];
  if (ds.includes('all')) return Object.values(MODULE_IDS); // Admin thấy tất cả
  return ds;
};