/**
 * API: gb_api_Print
 * Vai trò: Xử lý và định dạng dữ liệu thô sang dữ liệu in ấn (Print-ready)
 * Tuân thủ: Quy định 2025 của Tập đoàn Phương Châu (TNR 14, lề 3.5cm) 
 */

import { readMetricStore, getDashboardRowsFromStore } from '../gb_components/gb_shared/DashboardMetricStore.jsx';

/**
 * Chuẩn bị dữ liệu in cho Dashboard Giao ban từ MetricStore.
 * Hàm này lấy dữ liệu dashboard đã được tính toán và trả về một cấu trúc sẵn sàng cho việc in.
 * @param {Date} date - Ngày cần lấy dữ liệu.
 * @returns {Promise<object>} - Dữ liệu đã được chuẩn bị để in.
 */
export const gb_prepareDashboardPrintData = async (date = new Date()) => {
  // 1. Đọc store chứa lịch sử số liệu
  const store = await readMetricStore();

  // 2. Lấy dữ liệu các hàng của dashboard đã được tính toán cho ngày hôm nay
  // Dữ liệu này đã bao gồm các hàng tiêu đề (isHeader: true) để phân nhóm
  const dashboardRows = getDashboardRowsFromStore(store, date);

  // 3. Chuẩn bị dữ liệu trả về
  return {
    rows: dashboardRows, // Dữ liệu hàng, bao gồm cả tiêu đề nhóm
    printTime: new Date().toLocaleString('vi-VN'),
    nguoiXuat: "Hệ thống Báo cáo Giao ban", // Có thể thay đổi dựa trên người dùng đăng nhập
  };
};

/*
Hàm cũ không còn phù hợp với yêu cầu mới, tạm thời comment lại để tham khảo.
export const gb_preparePrintData = (rawKpiData, rawDirectives) => {
    // 1. Chuẩn hóa dữ liệu KPI (Đảm bảo không bị undefined)
    const formattedKpis = {
        hienDien: rawKpiData?.hienDien || 0,
        nhapVien: rawKpiData?.nhapVien || 0,
        xuatVien: rawKpiData?.xuatVien || 0,
        caSanh: rawKpiData?.caSanh || 0,
        sanhMo: rawKpiData?.sanhMo || 0,
    };

    // 2. Lọc và định dạng danh sách chỉ đạo (Chỉ lấy các chỉ đạo chưa hoàn thành để báo cáo)
    const activeDirectives = Array.isArray(rawDirectives) 
        ? rawDirectives
            .filter(d => d.trangThai !== 'Đã hoàn thành')
            .map((d, index) => ({
                stt: index + 1,
                noiDung: d.noiDung,
                donVi: d.donViThucHien,
                han: d.thoiHan
            }))
        : [];

    return {
        kpis: formattedKpis,
        directives: activeDirectives,
        printTime: new Date().toLocaleString('vi-VN'),
        nguoiXuat: "BS.CKII. Hồ Tấn Thịnh" // Mặc định theo tài khoản bác sĩ
    };
};
*/
