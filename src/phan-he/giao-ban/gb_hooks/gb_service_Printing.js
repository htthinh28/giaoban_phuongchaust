/**
 * FILE: gb_service_Printing.js
 * SỬA LỖI #3: gb_print_TemplateVien.jsx là React component,
 * không phải hàm HTML generator — không thể gọi trực tiếp.
 *
 * GIẢI PHÁP: Import hàm generateHtmlVien (thuần JS, export riêng)
 * từ gb_print_TemplateVien.jsx thay vì import default component.
 * Tương tự, generateHtmlKhoa đã đúng kiến trúc (export named function).
 *
 * SỬA LỖI #5 (liên quan): Thêm guard Platform.OS trước khi gọi expo-print
 * trên web thì dùng window.print(), trên mobile thì dùng expo-print.
 */

import { Platform } from 'react-native';
import { luuDuLieu, layDuLieu } from '../gb_components/gb_shared/TienIchLuuTru';
import { printStyles } from '../gb_components/gb_printing/gb_print_Styles';
import { generateHtmlKhoa } from '../gb_components/gb_printing/gb_print_TemplateKhoa';
// ✅ Import named export (hàm HTML thuần), KHÔNG phải default (React component)
import { generateHtmlVien } from '../gb_components/gb_printing/gb_print_TemplateVien';

/**
 * SERVICE IN ẤN & CHỐT DỮ LIỆU CHUẨN JCI
 * @param {string} mode     - 'KHOA' hoặc 'VIEN'
 * @param {string} tenKhoa  - Tên khoa cụ thể nếu mode là 'KHOA'
 * @returns {{ success: boolean, message: string }}
 */
export const thucThiInVaLuuTru = async (mode = 'KHOA', tenKhoa = '') => {
  try {
    const ngayHienTai = new Date().toLocaleDateString('vi-VN').replace(/\//g, '_');
    const thoiGianChot = new Date().toLocaleString('vi-VN');

    let htmlFinal = '';
    let dataToLock = {};

    // ── 1. LẤY DỮ LIỆU & TẠO HTML ─────────────────────────────────────────
    if (mode === 'VIEN') {
      dataToLock = {
        khoiLamSang: await Promise.resolve(layDuLieu('DATA_KLS_TOTAL', {})),
        khoiVanHanh: await Promise.resolve(layDuLieu('DATA_KVH_TOTAL', {})),
        khoiCanLamSang: await Promise.resolve(layDuLieu('DATA_KCLS_TOTAL', {}))
      };
      // ✅ Gọi hàm thuần JS — không phải React component
      htmlFinal = generateHtmlVien(dataToLock, printStyles, thoiGianChot);
    } else {
      const storageKey = `DATA_GB_${tenKhoa}`;
      dataToLock = await Promise.resolve(layDuLieu(storageKey, {}));
      htmlFinal   = generateHtmlKhoa(tenKhoa, dataToLock, printStyles, thoiGianChot);
    }

    // ── 2. THỰC HIỆN IN ─────────────────────────────────────────────────────
    // ✅ Guard Platform: Web dùng window.print(), Mobile dùng expo-print
    if (Platform.OS === 'web') {
      // Mở cửa sổ in của trình duyệt với nội dung HTML đã tạo
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlFinal);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
      } else {
        throw new Error('Trình duyệt đã chặn cửa sổ in. Vui lòng cho phép popup.');
      }
    } else {
      // Import động để tránh lỗi trên Web (expo-print chỉ cần trên mobile)
      const Print = await import('expo-print');
      await Print.printAsync({ html: htmlFinal });
    }

    // ── 3. CHỐT & LƯU TRỮ DỮ LIỆU (ARCHIVING) ─────────────────────────────
    const KEY_ARCHIVE_NGAY = `KHO_LUU_TRU_GIAO_BAN_${ngayHienTai}`;
    const danhSachDaLuu = await Promise.resolve(layDuLieu(KEY_ARCHIVE_NGAY, []));

    const banGhiMoi = {
      id:           Date.now(),
      loaiBaoCao:   mode,
      tenDonVi:     mode === 'VIEN' ? 'TOÀN VIỆN' : tenKhoa,
      thoiGianChot: thoiGianChot,
      duLieuGoc:    dataToLock,
      trangThai:    'DA_IN_VA_CHOT'
    };

    await Promise.resolve(luuDuLieu(KEY_ARCHIVE_NGAY, [...danhSachDaLuu, banGhiMoi]));

    return { success: true, message: 'Đã in và chốt dữ liệu thành công.' };

  } catch (error) {
    console.error('[gb_service_Printing] Lỗi:', error);
    return { success: false, message: error.message };
  }
};