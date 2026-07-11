import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { kinhTabNgang, kinhTheNhe } from '../../cau-hinh/giao-dien-morphism';
import { FONT_CHU, MAU_SAC } from '../../cau-hinh/hang-so-he-thong';
import { usePersistentWebRouteState } from '../../tien-ich/dieu-huong-web';
import TabSangLoc from './dd_tab_SangLoc';
import TabDashboardTheoDoi from './dd_tab_DashboardTheoDoi';
import TabNCP from './dd_tab_NCP';
import TabTietChe from './dd_tab_TietChe';
import TabTongHopInAn from './dd_tab_TongHopInAn';
import TabQuanLyChatLuong from './dd_tab_QuanLyChatLuong';
import TabQuanLyHoatDong from './dd_tab_QuanLyHoatDong';

const KINH_HDR = kinhTheNhe(0.48);
const KINH_TAB_ROW = kinhTabNgang();

// Cấu trúc thông tin bệnh nhân chuẩn HIS — dùng chung toàn bộ module
const BENH_NHAN_MAC_DINH = {
  // A. Hành chính
  maBN: '', tenBN: '', ngaySinh: '', gioiTinh: 'NAM',
  soCCCD: '', soDienThoai: '',
  diaChi_phuong: '', diaChi_huyen: '', diaChi_tinh: '',
  // Người giám hộ (bắt buộc < 72 tháng tuổi)
  tenNguoiThan: '', quanHe: '', sdtNguoiThan: '', cccdNguoiThan: '',
  // B. BHYT
  maBHYT: '', bhytTuNgay: '', bhytDenNgay: '',
  noiKCBBanDau: '', giayChuyen: '',
  // C. Chuyên môn ban đầu
  lyDoKham: '', tienSuDiUng: '',
  tienSuBenhCaNhan: '', tienSuBenhGiaDinh: '',
  // Sinh tồn
  mach: '', nhietDo: '', huyetAp: '', nhipTho: '', spO2: '',
  // Nhân trắc & lâm sàng
  canNang: '', chieuCao: '',
  icd10: '', khoaPhong: '', bacSiChiDinh: '', tuoi: '', thoiGianNhapVien: '', loaiTiepNhan: '',
  maCheDoAn: '', maCheDoNoiBo: '', tenCheDoAn: '',
};

const DANH_SACH_TAB = [
  { id: 'DASHBOARD', ten: 'Dashboard theo dõi', icon: '📊', mo_ta: 'Nội trú · Ngoại trú · Thực đơn · Suất ăn' },
  { id: 'SANG_LOC', ten: 'Sàng lọc & Đánh giá', icon: '🔍', mo_ta: 'NRS-2002 · DD-04 WHO · MNA-SF · Thai kỳ' },
  { id: 'NCP', ten: 'Chỉ định & Can thiệp', icon: '🥗', mo_ta: 'NCP · QĐ 4930 · Tương tác thuốc' },
  { id: 'TIET_CHE', ten: 'Tiết chế & Cung ứng', icon: '🍽️', mo_ta: 'Thực đơn tuần · Xuất ăn · ATTP' },
  { id: 'QL_CL', ten: 'Quản lý chất lượng', icon: '📈', mo_ta: 'BYT · JCI v8 · Báo cáo tự động' },
  { id: 'QL_HD', ten: 'Quản lý hoạt động', icon: '📋', mo_ta: 'KPI 24h · Checklist · Khắc phục' },
  { id: 'TONG_HOP', ten: 'Tổng hợp & In ấn', icon: '🖨️', mo_ta: 'Hồ sơ · Kết quả tư vấn' },
];

export default function CdssManHinhChinh() {
  const [tabHienTai, setTabHienTai] = usePersistentWebRouteState('ddTab', 'DASHBOARD', DANH_SACH_TAB.map((item) => item.id));
  const [benhNhan, setBenhNhan] = useState(BENH_NHAN_MAC_DINH);

  const renderNoiDung = () => {
    switch (tabHienTai) {
      case 'SANG_LOC': return <TabSangLoc benhNhan={benhNhan} setBenhNhan={setBenhNhan} />;
      case 'DASHBOARD': return <TabDashboardTheoDoi />;
      case 'NCP': return <TabNCP benhNhan={benhNhan} setBenhNhan={setBenhNhan} />;
      case 'TIET_CHE': return <TabTietChe benhNhan={benhNhan} />;
      case 'QL_CL': return <TabQuanLyChatLuong />;
      case 'QL_HD': return <TabQuanLyHoatDong />;
      case 'TONG_HOP': return <TabTongHopInAn benhNhan={benhNhan} />;
      default: return <TabDashboardTheoDoi />;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.orbTop} />
      <View style={styles.orbBottom} />
      {/* HEADER MODULE */}
      <View style={styles.moduleHeader}>
        <View style={styles.headerLeft}>
          <Text style={styles.moduleIcon}>🍎</Text>
          <View>
            <Text style={styles.moduleTen}>Dinh dưỡng lâm sàng</Text>
            <Text style={styles.moduleSub}>Clinical Nutrition Decision Support</Text>
          </View>
        </View>
        <View style={styles.jciBadge}>
          <Text style={styles.jciBadgeText}>JCI · QĐ4930</Text>
        </View>
      </View>

      {/* THANH TABS */}
      <View style={styles.tabContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {DANH_SACH_TAB.map(tab => (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setTabHienTai(tab.id)}
              style={[styles.tabItem, tabHienTai === tab.id && styles.tabItemActive]}
            >
              <Text style={styles.tabIcon}>{tab.icon}</Text>
              <Text style={[styles.tabTen, tabHienTai === tab.id && styles.tabTenActive]}>
                {tab.ten}
              </Text>
              <Text style={styles.tabMoTa}>{tab.mo_ta}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* NỘI DUNG TAB */}
      <View style={styles.content}>
        {renderNoiDung()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },

  orbTop: {
    position: 'absolute', top: -40, right: -20, width: 180, height: 180,
    borderRadius: 999, backgroundColor: `${MAU_SAC.chinh}22`,
  },
  orbBottom: {
    position: 'absolute', bottom: 80, left: -30, width: 220, height: 220,
    borderRadius: 999, backgroundColor: 'rgba(14,165,233,0.16)',
  },

  moduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.5)',
    ...KINH_HDR,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  moduleIcon: { fontSize: 28 },
  moduleTen: { fontFamily: FONT_CHU.chinh, fontSize: 17, fontWeight: '700', color: '#0F172A' },
  moduleSub: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000', marginTop: 1 },
  jciBadge: { backgroundColor: 'rgba(255,255,255,0.5)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: MAU_SAC.chinh },
  jciBadgeText: { fontFamily: FONT_CHU.chinh, fontSize: 11, fontWeight: '700', color: MAU_SAC.chinh },

  tabContainer: {
    ...KINH_TAB_ROW,
  },
  tabItem: {
    paddingHorizontal: 14, paddingVertical: 10,
    borderBottomWidth: 3, borderBottomColor: 'transparent',
    minWidth: 148,
  },
  tabItemActive: { borderBottomColor: MAU_SAC.chinh, backgroundColor: 'rgba(255,255,255,0.32)' },
  tabIcon: { fontSize: 18, marginBottom: 2, textAlign: 'center' },
  tabTen: { fontFamily: FONT_CHU.chinh, fontSize: 13, fontWeight: '700', color: '#000000', textAlign: 'center' },
  tabTenActive: { color: MAU_SAC.chinh },
  tabMoTa: { fontFamily: FONT_CHU.chinh, fontSize: 10, color: '#000000', textAlign: 'center', marginTop: 1 },

  content: { flex: 1 },

  // ── LEGACY (giữ để không vỡ nếu còn ref bên ngoài) ──
  card: {
    width: '100%', maxWidth: 640, padding: 24, borderRadius: 20,
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0',
  },
  badge: {
    alignSelf: 'flex-start', marginBottom: 12, paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 999, backgroundColor: '#FCE7F3', color: MAU_SAC.chinh, fontSize: 12, fontWeight: '700',
  },
  title: { marginBottom: 10, color: '#0F172A', fontSize: 28, fontWeight: '700' },
  description: { color: '#000000', fontSize: 16, lineHeight: 24 },
});

