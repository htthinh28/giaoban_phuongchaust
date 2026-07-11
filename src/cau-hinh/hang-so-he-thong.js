import { Platform } from 'react-native';

export const MAU_SAC = {
  chinh: '#E3007B', // Hồng Phương Châu
  phu: '#FCE4EC',   
  nen: '#F8FAFC',   
  chu: '#000000',   
  chuNhat: '#000000',
  trang: '#FFFFFF',
  canhBao: '#DC2626', // Màu đỏ cho bệnh nặng/cấp cứu
  thanhCong: '#16A34A'
};

export const KICH_THUOC = {
  mobile: 768,      
  tablet: 1024,     
  chiTietBoGoc: 16  
};

export const HIEU_UNG = {
  shadowMem: '0px 10px 30px rgba(227, 0, 123, 0.05)', 
  shadowDam: '0px 4px 15px rgba(0, 0, 0, 0.08)'       
};

export const FONT_CHU = {
  chinh: Platform.OS === 'web' 
    ? 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    : 'System'
};

export const URL_LOGO = 'https://i.ibb.co/PvxK81Px/logo-pc.png';

/**
 * DANH SÁCH PHÂN HỆ HỆ THỐNG
 * Lưu ý: ID được chuyển sang dạng chữ hoa để đồng bộ với logic lập trình.
 */
export const PHAN_HE_HE_THONG = [
  { id: 'GIAO_BAN', ten: 'Giao ban lâm sàng', tenGon: 'Giao ban', icon: '🤝', trangThai: 'active' },
  { id: 'DINH_DUONG', ten: 'CDSS dinh dưỡng', tenGon: 'Dinh dưỡng', icon: '🍎', trangThai: 'active' },
  { id: 'LIEN_KET', ten: 'Clinical pathway', tenGon: 'Pathway', icon: '🧭', trangThai: 'active' },
  { id: 'PORTAL', ten: 'Cổng nhân viên', tenGon: 'Cổng NV', icon: '🌐', trangThai: 'coming-soon' },
  { id: 'DA_KHOA', ten: 'Khối đa khoa', tenGon: 'Đa khoa', icon: '🩺', trangThai: 'coming-soon' },
  { id: 'NHI_KHOA', ten: 'Nhi khoa', tenGon: 'Nhi khoa', icon: '🧸', trangThai: 'coming-soon' },
  { id: 'QLCL', ten: 'Quản lý chất lượng', tenGon: 'QLCL', icon: '📋', trangThai: 'coming-soon' },
  { id: 'DIEU_DUONG', ten: 'Quản lý điều dưỡng', tenGon: 'Điều dưỡng', icon: '🏥', trangThai: 'coming-soon' },
  { id: 'HCNS', ten: 'Hành chính nhân sự', tenGon: 'HCNS', icon: '👥', trangThai: 'coming-soon' },
  { id: 'QTHT', ten: 'Quản trị hệ thống', tenGon: 'QTHT', icon: '⚙️', trangThai: 'coming-soon' },
  { id: 'TNKH', ten: 'Tiếp nhận khách hàng', tenGon: 'Tiếp nhận', icon: '🤝', trangThai: 'beta' },
  { id: 'KPI', ten: 'Quản lý KPI', tenGon: 'KPI', icon: '📈', trangThai: 'coming-soon' },
  { id: 'SAN_PHU_KHOA', ten: 'Sản phụ khoa', tenGon: 'Sản phụ', icon: '👶', trangThai: 'coming-soon' },
];