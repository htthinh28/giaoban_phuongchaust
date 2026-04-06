import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { MAU_SAC } from '../../../../../../cau-hinh/hang-so-he-thong';

// 1. IMPORT CÔNG CỤ LƯU TRỮ VÀ BANNER CHỈ ĐẠO
import { luuDuLieu, layDuLieu } from '../../../gb_shared/TienIchLuuTru';

// 2. IMPORT CÁC KHOA LÂM SÀNG
import KhoaKhamCapCuu from './khoakham_capcuu';
import KhoaNhiNoiTru from './nhinoitru';
import KhoaSosinh from './sosinh';
import KhoaSanNoiTru from './sannoitru';
import KhoaCapCuuSan from './capcuusan';
import KhoaNoiTruDaKhoa from './noitrudakhoa';
import KhoaGayMeHoiSuc from './gaymehoisuc';

const DANH_SACH_KHOA = [
  "Khoa Khám bệnh - Cấp cứu", 
  "Khoa Nhi (Nội trú)", 
  "Khoa Sơ sinh", 
  "Khoa Sản (Nội trú)", 
  "Cấp cứu Sản (CCS-PS)", 
  "Nội trú Đa khoa", 
  "Gây mê Hồi sức"
];

const STORAGE_KEY_KLS = 'KLS_ACTIVE_TAB_PC';

export default function KhoiLamSang() {
  // =========================================================================
  // LOGIC: KHÔI PHỤC TAB ĐANG ĐỨNG TỪ BỘ NHỚ
  // =========================================================================
  const [selectedKhoa, setSelectedKhoa] = useState(DANH_SACH_KHOA[0]);

  
  useEffect(() => {
    let mounted = true;

    const restoreSelectedKhoa = async () => {
      const saved = await Promise.resolve(layDuLieu(STORAGE_KEY_KLS, DANH_SACH_KHOA[0]));
      if (mounted && typeof saved === 'string' && DANH_SACH_KHOA.includes(saved)) {
        setSelectedKhoa(saved);
      }
    };

    restoreSelectedKhoa();
    return () => {
      mounted = false;
    };
  }, []);
  // Tự động lưu Tab khi có sự thay đổi
  useEffect(() => {
    luuDuLieu(STORAGE_KEY_KLS, selectedKhoa);
  }, [selectedKhoa]);

  // HÀM ĐIỀU HƯỚNG RENDER COMPONENT THEO KHOA
  const renderKhoaContent = () => {
    switch (selectedKhoa) {
      case "Khoa Khám bệnh - Cấp cứu": return <KhoaKhamCapCuu />;
      case "Khoa Nhi (Nội trú)": return <KhoaNhiNoiTru />;
      case "Khoa Sơ sinh": return <KhoaSosinh />;
      case "Khoa Sản (Nội trú)": return <KhoaSanNoiTru />;
      case "Cấp cứu Sản (CCS-PS)": return <KhoaCapCuuSan />;
      case "Nội trú Đa khoa": return <KhoaNoiTruDaKhoa />;
      case "Gây mê Hồi sức": return <KhoaGayMeHoiSuc />;
      default:
        return (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Vui lòng chọn khoa phòng để bắt đầu nhập liệu.</Text>
          </View>
        );
    }
  };

  return (
    <View style={styles.container}>
      
      {/* ================= THANH ĐIỀU HƯỚNG CÁC KHOA ================= */}
      <View style={styles.tabNav}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {DANH_SACH_KHOA.map(khoa => (
            <TouchableOpacity 
              key={khoa} 
              style={[styles.tabBtn, selectedKhoa === khoa && styles.tabBtnActive]} 
              onPress={() => setSelectedKhoa(khoa)}
            >
              <Text style={[styles.tabText, selectedKhoa === khoa && styles.tabTextActive]}>
                {khoa}
              </Text>
              {selectedKhoa === khoa && <View style={styles.activeIndicator} />}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      {/* ================= VÙNG NỘI DUNG NHẬP LIỆU ================= */}
      <View style={{ flex: 1 }}>
        {renderKhoaContent()}
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  tabNav: { 
    backgroundColor: '#FFF', 
    paddingVertical: 10, 
    paddingHorizontal: 15, 
    borderBottomWidth: 1, 
    borderColor: '#E2E8F0',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    elevation: 3,
    zIndex: 10
  },
  tabBtn: { 
    paddingHorizontal: 18, 
    paddingVertical: 12, 
    marginHorizontal: 4, 
    borderRadius: 8, 
    backgroundColor: '#F1F5F9', 
    borderWidth: 1, 
    borderColor: '#E2E8F0',
    position: 'relative'
  },
  tabBtnActive: { 
    backgroundColor: '#FFF', 
    borderColor: MAU_SAC?.chinh || '#E3007B',
  },
  tabText: { fontFamily: 'System', fontWeight: 'bold', color: '#000000', fontSize: 13 },
  tabTextActive: { color: MAU_SAC?.chinh || '#E3007B' },
  activeIndicator: {
    position: 'absolute',
    bottom: -1,
    left: '20%',
    right: '20%',
    height: 3,
    backgroundColor: MAU_SAC?.chinh || '#E3007B',
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3
  },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  emptyText: { fontFamily: 'System', fontSize: 15, color: '#000000', fontStyle: 'italic' }
});
