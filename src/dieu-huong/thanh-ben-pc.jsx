/**
 * FILE: src/dieu-huong/thanh-ben-pc.jsx
 * PHƯƠNG CHÂU IOS FIX: Loại bỏ dấu tiếng Việt trong code để sửa lỗi 'from' expected
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';

// PHƯƠNG CHÂU IOS FIX 1: Đổi CấuHình thành CauHinh (Không dấu)
import * as CauHinh from '../cau-hinh/hang-so-he-thong';
import { kinhThanhBen, kinhTheNhe, morphNutChon, morphNutLom } from '../cau-hinh/giao-dien-morphism';
import { locPhanHeTheoQuyen } from '../cau-hinh/phan-quyen-nguoi-dung';
import * as KhoLuuTru from '../kho-du-lieu/luu-tru-nguoi-dung';

// PHƯƠNG CHÂU IOS FIX 2: Fallback an toàn
const MAU = CauHinh?.MAU_SAC || { chinh: '#E3007B', chu: '#1E293B' };
const DANH_SACH = CauHinh?.PHAN_HE_HE_THONG || [];
const LOGO_URL = CauHinh?.URL_LOGO || '';

const KINH_SIDEBAR = kinhThanhBen();
const M_LOM = morphNutLom();
const M_CHON = morphNutChon();
const KINH_CHAN = kinhTheNhe(0.22);
const KINH_USER = kinhTheNhe(0.26);

export default function ThanhBenPC({ phanHeHienTai, setPhanHeHienTai }) {
  const nguoiDung = KhoLuuTru?.layThongTinNguoiDung?.() || { ten: 'Bác sĩ Phương Châu', chucVu: 'Hệ thống' };
  const danhSachHienThi = locPhanHeTheoQuyen(nguoiDung.chucVu, DANH_SACH);

  return (
    <View style={styles.container}>
      {/* KHU VỰC LOGO */}
      <View style={styles.logoArea}>
        {LOGO_URL ? (
          <Image source={{ uri: LOGO_URL }} style={styles.logoImg} resizeMode="contain" />
        ) : (
          <View style={[styles.logoImg, { backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' }]}>
            <Text style={{ fontSize: 10 }}>LOGO</Text>
          </View>
        )}
        <Text style={styles.brandName}>PHƯƠNG CHÂU</Text>
      </View>

      {/* DANH SÁCH MENU ĐIỀU HƯỚNG */}
      <ScrollView showsVerticalScrollIndicator={false} style={styles.menuScroll}>
        <Text style={styles.menuGroupTitle}>QUẢN TRỊ & LÂM SÀNG</Text>

        {danhSachHienThi.length > 0 ? danhSachHienThi.map((phanHe) => {
          const isActive = phanHeHienTai === phanHe.id;
          const badge = phanHe.trangThai === 'coming-soon' ? ' · sắp ra' : phanHe.trangThai === 'beta' ? ' · beta' : '';
          return (
            <TouchableOpacity
              key={phanHe.id}
              style={[styles.menuItem, isActive && styles.menuItemActive]}
              onPress={() => setPhanHeHienTai(phanHe.id)}
            >
              <Text style={styles.menuIcon}>{phanHe.icon || '🔹'}</Text>
              <Text style={[styles.menuText, isActive && styles.menuTextActive]}>
                {phanHe.ten}{badge}
              </Text>
            </TouchableOpacity>
          );
        }) : (
          <Text style={{ padding: 20, color: '#000000', fontSize: 12 }}>Đang tải menu...</Text>
        )}
      </ScrollView>

      {/* KHU VỰC THÔNG TIN NGƯỜI DÙNG */}
      <View style={styles.userArea}>
        <View style={styles.avatar}>
          <Text style={{ fontSize: 16 }}>👨‍⚕️</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.userName} numberOfLines={1}>{nguoiDung.ten}</Text>
          <Text style={styles.userRole} numberOfLines={1}>{nguoiDung.chucVu}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 268,
    borderRadius: 22,
    overflow: 'hidden',
    ...KINH_SIDEBAR,
  },
  logoArea: {
    ...KINH_CHAN,
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.4)',
    marginBottom: 12,
  },
  logoImg: { width: 60, height: 60, marginBottom: 10 },
  brandName: { fontSize: 16, fontWeight: 'bold', color: MAU.chinh },
  menuScroll: { flex: 1 },
  menuGroupTitle: { fontSize: 11, color: '#000000', paddingHorizontal: 20, marginBottom: 10, fontWeight: 'bold' },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 10,
    borderRadius: 14,
    marginBottom: 8,
    ...M_LOM,
  },
  menuItemActive: {
    ...M_CHON,
    borderRadius: 14,
  },
  menuIcon: { fontSize: 18, marginRight: 12 },
  menuText: { fontSize: 14, color: '#1E293B', fontWeight: '600' },
  menuTextActive: { color: '#FFF' },
  userArea: {
    ...KINH_USER,
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.45)',
  },
  avatar: { width: 35, height: 35, borderRadius: 17, backgroundColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  userName: { fontSize: 13, fontWeight: 'bold', color: '#1E293B' },
  userRole: { fontSize: 11, color: '#000000' }
});

