import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MAU_SAC } from '../../../../cau-hinh/hang-so-he-thong.js';
import { usePersistentWebRouteState } from '../../../../tien-ich/dieu-huong-web';

// Import 3 khối module với đường dẫn đã được chuẩn hóa
import KhoiLamSang from './formnhaplieu/khoilamsang/kls_index.jsx';
import KhoiCanLamSang from './formnhaplieu/khoicanlamsang/kcls_index.jsx';
import KhoiVanHanh from './formnhaplieu/khoivanhanh/kvh_index.jsx';

export default function GbTabFormNhapLieu() {
  const [activeTab, setActiveTab] = usePersistentWebRouteState('gbNhapLieuTab', 'LS', ['LS', 'CLS', 'VH']);

  return (
    <View style={styles.container}>
      {/* THANH ĐIỀU HƯỚNG 3 KHỐI LỚN */}
      <View style={styles.topNav}>
        <TouchableOpacity style={[styles.navBtn, activeTab === 'LS' && styles.navBtnActive]} onPress={() => setActiveTab('LS')}>
          <Text style={[styles.navText, activeTab === 'LS' && styles.navTextActive]}>KHỐI LÂM SÀNG</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navBtn, activeTab === 'CLS' && styles.navBtnActive]} onPress={() => setActiveTab('CLS')}>
          <Text style={[styles.navText, activeTab === 'CLS' && styles.navTextActive]}>KHỐI CẬN LÂM SÀNG</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navBtn, activeTab === 'VH' && styles.navBtnActive]} onPress={() => setActiveTab('VH')}>
          <Text style={[styles.navText, activeTab === 'VH' && styles.navTextActive]}>KHỐI VẬN HÀNH</Text>
        </TouchableOpacity>
      </View>

      {/* RENDER KHỐI TƯƠNG ỨNG */}
      <View style={{ flex: 1 }}>
        {activeTab === 'LS' && <KhoiLamSang />}
        {activeTab === 'CLS' && <KhoiCanLamSang />}
        {activeTab === 'VH' && <KhoiVanHanh />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  topNav: { flexDirection: 'row', backgroundColor: '#FFF', borderBottomWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 20 },
  navBtn: { paddingVertical: 15, paddingHorizontal: 20, borderBottomWidth: 3, borderColor: 'transparent' },
  navBtnActive: { borderColor: MAU_SAC?.chinh || '#E3007B' },
  navText: { fontFamily: 'System', fontSize: 14, fontWeight: 'bold', color: '#000000' },
  navTextActive: { color: MAU_SAC?.chinh || '#E3007B' }
});
