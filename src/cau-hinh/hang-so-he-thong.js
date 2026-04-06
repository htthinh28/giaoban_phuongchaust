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
  { id: 'GIAO_BAN', ten: 'Giao ban Lâm sàng', icon: '🤝' },
  { id: 'DINH_DUONG', ten: 'CDSS Dinh dưỡng', icon: '🍎' },
  { id: 'LIEN_KET', ten: 'Clinical pathway', icon: '🧭' },
  { id: 'PORTAL', ten: 'Cổng nhân viên', icon: '🌐' },
  { id: 'DA_KHOA', ten: 'Khối Đa khoa', icon: '🩺' },
  { id: 'NHI_KHOA', ten: 'Nhi khoa', icon: '🧸' },
  { id: 'QLCL', ten: 'Quản lý Chất lượng', icon: '📋' },
  { id: 'DIEU_DUONG', ten: 'Quản lý Điều dưỡng', icon: '🏥' },
  { id: 'HCNS', ten: 'Hành chính Nhân sự', icon: '👥' },
  { id: 'QTHT', ten: 'Quản trị Hệ thống', icon: '⚙️' },
  { id: 'TNKH', ten: 'Tiếp nhận Khách hàng', icon: '🤝' },
  { id: 'KPI', ten: 'Quản lý KPIs', icon: '📈' },
  { id: 'SAN_PHU_KHOA', ten: 'Sản Phụ khoa', icon: '👶' },
];