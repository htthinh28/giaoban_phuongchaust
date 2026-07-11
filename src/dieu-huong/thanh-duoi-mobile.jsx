import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { kinhThanhDuoi } from '../cau-hinh/giao-dien-morphism';
import { PHAN_HE_HE_THONG, MAU_SAC } from '../cau-hinh/hang-so-he-thong';
import { locPhanHeTheoQuyen } from '../cau-hinh/phan-quyen-nguoi-dung';
import { layThongTinNguoiDung } from '../kho-du-lieu/luu-tru-nguoi-dung';

const KINH_DUOI = kinhThanhDuoi();

export default function ThanhDuoiMobile({ phanHeHienTai, setPhanHeHienTai }) {
  const nguoiDung = layThongTinNguoiDung();
  const menuRutGon = locPhanHeTheoQuyen(nguoiDung.chucVu, PHAN_HE_HE_THONG).slice(0, 4);

  return (
    <View style={styles.container}>
      {menuRutGon.map((item) => (
        <TouchableOpacity 
          key={item.id} 
          style={styles.tab} 
          onPress={() => setPhanHeHienTai(item.id)}
        >
          <Text style={styles.icon}>{item.icon}</Text>
          <Text
            style={[styles.label, phanHeHienTai === item.id && styles.labelActive]}
            numberOfLines={2}
          >
            {item.tenGon || item.ten}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    minHeight: 64,
    paddingVertical: 6,
    justifyContent: 'space-around',
    alignItems: 'center',
    ...KINH_DUOI,
  },
  tab: { alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 20 },
  label: { fontSize: 10, color: '#000000', marginTop: 4, textAlign: 'center', maxWidth: 72 },
  labelActive: { color: MAU_SAC.chinh, fontWeight: 'bold' }
});
