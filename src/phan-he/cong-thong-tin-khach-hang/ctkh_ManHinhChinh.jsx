import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FONT_CHU, MAU_SAC } from '../../cau-hinh/hang-so-he-thong';

export default function CtkhManHinhChinh() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.text}>HỆ THỐNG ĐANG ĐỢI KẾT NỐI DỮ LIỆU THỰC TẾ...</Text>
        <Text style={styles.subText}>Vui lòng thiết lập các module chức năng con trong thư mục này.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#F8FAFC' },
  card: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#E2E8F0', 
    borderStyle: 'dashed', 
    borderRadius: 12 
  },
  text: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: MAU_SAC.chinh, 
    fontFamily: FONT_CHU.chinh 
  },
  subText: { 
    fontSize: 14, 
    color: '#000000', 
    marginTop: 10, 
    fontFamily: FONT_CHU.chinh 
  }
});
