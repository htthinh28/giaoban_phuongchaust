/**
 * API: gb_api_GiaoBan
 * Vai trò: Truy vấn dữ liệu Giao ban từ HIS/EMR cho từng phân hệ
 * Tuân thủ: Bảo mật dữ liệu y tế JCI
 */

// Giả lập cơ sở dữ liệu tập trung (Sau này sẽ thay bằng API thực)
const MOCK_DB = {
  TONG_HOP: {
    hienDien: 215,
    nhapVien: 45,
    xuatVien: 38,
    caSanh: 12,
    sanhMo: 8,
    soSinh: 21,
    phauThuat: 5,
    suCo: 0,
    nguyKich: 1,
    hoiChan: 2
  },
  BENH_NANG: [
    {
      id: 'BN001',
      hoTen: 'NGUYỄN VĂN A',
      tuoi: 45,
      khoa: 'Khoa Sản',
      chanDoan: 'Hậu sản ngày 1 - Băng huyết sau sanh độ 3',
      tinhTrang: 'Mạch nhanh, HA dao động, đang truyền máu',
      huongXuTri: 'Theo dõi sát dấu hiệu sinh tồn mỗi 15p',
      mucDoKey: 'CRITICAL'
    },
    {
      id: 'BN002',
      hoTen: 'TRẦN THỊ B',
      tuoi: 28,
      khoa: 'Hồi sức (ICU)',
      chanDoan: 'Tiền sản giật nặng - Theo dõi HELLP',
      tinhTrang: 'Tiên lượng nặng, tiểu ít',
      huongXuTri: 'Hội chẩn liên viện buổi chiều',
      mucDoKey: 'WARNING'
    }
  ],
  KHOA_LS: {
    'Sản khoa': { hienDien: 42, nhapVien: 8, phauThuat: 3, bacSiTruc: 'BS.CKI. Nguyễn Văn A', ddt: 'CN. Đặng Minh Tâm' },
    'Nhi khoa': { hienDien: 35, nhapVien: 12, phauThuat: 0, bacSiTruc: 'BS. Lê Thị C', ddt: 'ĐD. Trần Văn D' }
  },
  KHOA_CLS: {
    xetNghiem: { tat: 45, tongMau: 350, mauKhan: 42 },
    cdha: { tat: 35, xquang: 80, sieuAm: 120, mri: 5 },
    duoc: { tongToa: 415, adr: 0 }
  },
  PHONG_BAN: {
    anNinh: 'Ổn định',
    kyThuat: '01 ca đang xử lý',
    nhanSu: { hienDien: 115, vang: 3 },
    it: 'Vận hành ổn định 24/7'
  },
  HO_CAN: {
    goiSanh: 18,
    ksk: 12,
    vip: 2,
    suatAn: 210,
    xeCapCuu: 2
  }
};

/**
 * Hàm lấy dữ liệu theo Tab và Ngày
 */
export const fetchGiaoBanData = async (tabId, date) => {
  console.log(`[API] Đang lấy dữ liệu cho Tab: ${tabId}, Ngày: ${date}`);
  
  // Giả lập thời gian phản hồi của Server (300ms)
  await new Promise(resolve => setTimeout(resolve, 300));

  // Trả về dữ liệu tương ứng hoặc Object trống nếu không tìm thấy
  return MOCK_DB[tabId] || {};
};

/**
 * Hàm cập nhật chỉ đạo mới (Post dữ liệu)
 */
export const postDirective = async (directiveData) => {
  console.log('[API] Đang lưu chỉ đạo mới:', directiveData);
  return { status: 'success', id: 'DIR' + Math.random().toString(16).slice(2, 8).toUpperCase() };
};