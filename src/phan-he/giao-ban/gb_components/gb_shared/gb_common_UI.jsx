import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// 1. COMPONENT: Thẻ thống kê (Hiển thị các con số KPI)
export const GB_StatCard = ({ label, value, color = '#3B82F6', unit = '' }) => (
  <View style={[styles.statCard, { borderLeftColor: color }]}>
    <Text style={styles.statLabel}>{label}</Text>
    <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
      <Text style={[styles.statValue, { color: color }]}>{value}</Text>
      {unit !== '' && <Text style={styles.statUnit}> {unit}</Text>}
    </View>
  </View>
);

// 2. COMPONENT: Tiêu đề phân đoạn (Sử dụng chuẩn màu của Phương Châu)
export const GB_HeaderSection = ({ title, subTitle, icon }) => (
  <View style={styles.headerBox}>
    <View style={styles.headerLine} />
    <View style={{ marginLeft: 10 }}>
      <Text style={styles.headerTitle}>{icon} {title}</Text>
      {subTitle && <Text style={styles.headerSub}>{subTitle}</Text>}
    </View>
  </View>
);

// 3. COMPONENT BỔ SUNG: Nhãn trạng thái (Badge cho bệnh nặng, chỉ đạo)
export const GB_Badge = ({ label, color = '#3B82F6' }) => (
  <View style={[styles.badgeContainer, { backgroundColor: color + '15', borderColor: color }]}>
    <Text style={[styles.badgeText, { color: color }]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  // Style Thẻ thống kê
  statCard: { 
    backgroundColor: '#FFF', 
    padding: 15, 
    borderRadius: 10, 
    borderWidth: 1, 
    borderColor: '#E2E8F0', 
    borderLeftWidth: 5,
    boxShadow: '0px 2px 4px rgba(0,0,0,0.05)', 
    flex: 1, 
    minWidth: 160, 
    marginBottom: 10
  },
  statLabel: { fontSize: 12, color: '#000000', fontWeight: 'bold' },
  statValue: { fontSize: 24, fontWeight: 'bold', marginTop: 5 },
  statUnit: { fontSize: 13, color: '#000000' },
  
  // Style Tiêu đề
  headerBox: { flexDirection: 'row', alignItems: 'center', marginVertical: 15 },
  headerLine: { width: 4, height: 24, backgroundColor: '#E3007B', borderRadius: 2 },
  headerTitle: { fontSize: 16, fontWeight: 'bold', color: '#1E293B' },
  headerSub: { fontSize: 12, color: '#000000', fontStyle: 'italic', marginTop: 2 },
  
  // Style Badge
  badgeContainer: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    alignItems: 'center'
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase'
  }
});
