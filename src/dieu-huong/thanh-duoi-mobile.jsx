import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { PHAN_HE_HE_THONG, MAU_SAC } from '../cau-hinh/hang-so-he-thong';

export default function ThanhDuoiMobile({ phanHeHienTai, setPhanHeHienTai }) {
  // Chỉ lấy 4 phân hệ quan trọng nhất để hiện thị dưới thanh mobile cho gọn
  const menuRutGon = PHAN_HE_HE_THONG.slice(0, 4);

  return (
    <View style={styles.container}>
      {menuRutGon.map((item) => (
        <TouchableOpacity 
          key={item.id} 
          style={styles.tab} 
          onPress={() => setPhanHeHienTai(item.id)}
        >
          <Text style={styles.icon}>{item.icon}</Text>
          <Text style={[styles.label, phanHeHienTai === item.id && styles.labelActive]}>
            {item.ten.split(' ').pop()} 
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flexDirection: 'row', 
    height: 65, 
    backgroundColor: '#fff', 
    borderTopWidth: 1, 
    borderTopColor: '#E2E8F0',
    justifyContent: 'space-around',
    alignItems: 'center'
  },
  tab: { alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 20 },
  label: { fontSize: 10, color: '#000000', marginTop: 4 },
  labelActive: { color: MAU_SAC.chinh, fontWeight: 'bold' }
});
