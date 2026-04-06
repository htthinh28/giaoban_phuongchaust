import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Text, useWindowDimensions } from 'react-native';
import { MAU_SAC } from '../../cau-hinh/hang-so-he-thong';
import { usePersistentWebRouteState } from '../../tien-ich/dieu-huong-web';

// ✅ 1. IMPORT CÁC TABS GỐC CỦA BẠN (TUYỆT ĐỐI KHÔNG ĐỂ ĐUÔI .jsx)
import TabDashboardAI from './gb_components/gb_tabs/gb_tab_DashboardAI';
import TabHuddleTapDoan from './gb_components/gb_tabs/gb_tab_HuddleTapDoan';
import TabFormNhapLieu from './gb_components/gb_tabs/gb_tab_FormNhapLieu';
import TabThongBao from './gb_components/gb_tabs/gb_tab_ThongBao';
import TabBenhTheoDoi from './gb_components/gb_tabs/gb_tab_BenhTheoDoi';
import GbDirectiveSidebar from './gb_components/gb_shared/GbDirectiveSidebar';

export default function ManHinhGiaoBan() {
  const { width } = useWindowDimensions();
  // Danh sách các tab chuẩn theo file của bạn
  const DANH_SACH_TAB = [
    { id: 'DASHBOARD_AI', ten: 'Dashboard AI', icon: 'AI' },
    { id: 'HUDDLE_TAP_DOAN', ten: 'Bảng Huddle', icon: 'HD' },
    { id: 'NHAP_LIEU', ten: 'Nhập liệu Giao ban', icon: 'NL' },
    { id: 'THONG_BAO', ten: 'Thông báo', icon: 'TB' },
    { id: 'BENH_THEO_DOI', ten: 'Bệnh theo dõi', icon: 'TD' },
  ];
  const [tabHienTai, setTabHienTai] = usePersistentWebRouteState('gbTab', 'DASHBOARD_AI', DANH_SACH_TAB.map((item) => item.id));
  const shouldShowDirectiveSidebar = ['DASHBOARD_AI', 'HUDDLE_TAP_DOAN', 'NHAP_LIEU'].includes(tabHienTai);
  const isWideLayout = width >= 1180;

  // ✅ 2. RENDER COMPONENT TƯƠNG ỨNG TỪ FILE CỦA BẠN
  const renderNoiDungTab = () => {
    switch (tabHienTai) {
      case 'DASHBOARD_AI': return <TabDashboardAI />;
      case 'HUDDLE_TAP_DOAN': return <TabHuddleTapDoan />;
      case 'NHAP_LIEU': return <TabFormNhapLieu />;
      case 'THONG_BAO': return <TabThongBao />;
      case 'BENH_THEO_DOI': return <TabBenhTheoDoi />;
      default: return <TabDashboardAI />;
    }
  };

  return (
    <View style={styles.container}>
      {/* THANH ĐIỀU HƯỚNG TABS */}
      <View style={styles.tabContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {DANH_SACH_TAB.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => setTabHienTai(item.id)}
              style={[styles.tabItem, tabHienTai === item.id && styles.tabActive]}
            >
              <Text style={styles.tabIcon}>{item.icon}</Text>
              <Text style={[styles.tabText, tabHienTai === item.id && styles.tabTextActive]}>
                {item.ten}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* KHÔNG GIAN BÊN DƯỚI DÀNH TRỌN CHO CODE CỦA BẠN */}
      <View style={styles.content}>
        {shouldShowDirectiveSidebar ? (
          <View style={[styles.contentRow, !isWideLayout && styles.contentColumn]}>
            {!isWideLayout ? <GbDirectiveSidebar mainTab={tabHienTai} /> : null}
            <View style={styles.mainContentArea}>{renderNoiDungTab()}</View>
            {isWideLayout ? <GbDirectiveSidebar mainTab={tabHienTai} /> : null}
          </View>
        ) : (
          renderNoiDungTab()
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  tabContainer: { backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  tabItem: { flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: MAU_SAC.chinh },
  tabIcon: { marginRight: 8, fontSize: 16, fontFamily: 'System' },
  tabText: { fontFamily: 'System', fontWeight: '600', color: '#000000', fontSize: 14 },
  tabTextActive: { color: MAU_SAC.chinh, fontWeight: 'bold' },
  content: { flex: 1 },
  contentRow: { flex: 1, flexDirection: 'row', gap: 16, padding: 16 },
  contentColumn: { flexDirection: 'column', padding: 12 },
  mainContentArea: { flex: 1, minWidth: 0 }
});
