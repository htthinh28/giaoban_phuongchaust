import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { MAU_SAC } from '../../../../../../cau-hinh/hang-so-he-thong';

// =========================================================================
// 1. IMPORT CÔNG CỤ LƯU TRỮ VÀ BANNER CHỈ ĐẠO CHUNG
// =========================================================================
import { luuDuLieu, layDuLieu } from '../../../gb_shared/TienIchLuuTru';

// =========================================================================
// 2. IMPORT CÁC COMPONENT ĐẶC TẢ CỦA KHỐI CẬN LÂM SÀNG
// =========================================================================
import KhoaChanDoanHinhAnh from './chandoanhinhanh';
import KhoaXetNghiem from './xetnghiem';
import KhoaDuoc from './duoc';
import KhoaDinhDuongTietChe from './dinhduongtietche';

const DANH_SACH_KCLS = [
  "Chẩn đoán hình ảnh",
  "Xét nghiệm",
  "Dược",
  "Dinh dưỡng và tiết chế",
];

const STORAGE_KEY_KCLS = 'KCLS_ACTIVE_TAB_PC';

/** Đổi nhãn tab cũ để không mất tab đã lưu trong localStorage */
const TEN_TAB_KCLS_CU = {
  'Dinh dưỡng tiết chế': 'Dinh dưỡng và tiết chế',
};

export default function KclsIndex() {
  // =========================================================================
  // LOGIC: KHÔI PHỤC TAB ĐANG ĐỨNG TỪ BỘ NHỚ (GIỮ TAB KHI F5)
  // =========================================================================
  const [selectedKhoa, setSelectedKhoa] = useState(DANH_SACH_KCLS[0]);

  
  useEffect(() => {
    let mounted = true;

    const restoreSelectedKhoa = async () => {
      const saved = await Promise.resolve(layDuLieu(STORAGE_KEY_KCLS, DANH_SACH_KCLS[0]));
      const chuanHoa = typeof saved === 'string' ? (TEN_TAB_KCLS_CU[saved] || saved) : saved;
      if (mounted && typeof chuanHoa === 'string' && DANH_SACH_KCLS.includes(chuanHoa)) {
        setSelectedKhoa(chuanHoa);
      }
    };

    restoreSelectedKhoa();
    return () => {
      mounted = false;
    };
  }, []);
  // Tự động lưu Tab khi bác sĩ chuyển khoa
  useEffect(() => {
    luuDuLieu(STORAGE_KEY_KCLS, selectedKhoa);
  }, [selectedKhoa]);

  // HÀM ĐIỀU HƯỚNG RENDER COMPONENT
  const renderContent = () => {
    switch (selectedKhoa) {
      case "Chẩn đoán hình ảnh":
        return <KhoaChanDoanHinhAnh />;
      case "Xét nghiệm":
        return <KhoaXetNghiem />;
      case "Dược":
        return <KhoaDuoc />;
      case "Dinh dưỡng và tiết chế":
        return <KhoaDinhDuongTietChe />;
      default:
        return (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Vui lòng chọn bộ phận để nhập liệu báo cáo.</Text>
          </View>
        );
    }
  };

  return (
    <View style={styles.container}>
      
      {/* ================= THANH ĐIỀU HƯỚNG CẬN LÂM SÀNG ================= */}
      <View style={styles.tabNav}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {DANH_SACH_KCLS.map(khoa => (
            <TouchableOpacity 
              key={khoa} 
              style={[styles.tabBtn, selectedKhoa === khoa && styles.tabBtnActive]} 
              onPress={() => setSelectedKhoa(khoa)}
            >
              <Text style={[styles.tabText, selectedKhoa === khoa && styles.tabTextActive]}>
                {khoa}
              </Text>
              {/* Chỉ báo vạch màu hồng khi chọn */}
              {selectedKhoa === khoa && <View style={styles.activeIndicator} />}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      {/* ================= VÙNG NỘI DUNG CHI TIẾT ================= */}
      <View style={{ flex: 1 }}>
        {renderContent()}
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F8FAFC' 
  },
  tabNav: { 
    backgroundColor: '#FFF', 
    paddingVertical: 10, 
    paddingHorizontal: 15, 
    borderBottomWidth: 1, 
    borderColor: '#E2E8F0',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
    zIndex: 10
  },
  tabBtn: { 
    paddingHorizontal: 20, 
    paddingVertical: 12, 
    marginHorizontal: 5, 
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
  tabText: { 
    fontFamily: 'System', 
    fontWeight: 'bold', 
    color: '#000000', 
    fontSize: 13 
  },
  tabTextActive: { 
    color: MAU_SAC?.chinh || '#E3007B' 
  },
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  emptyText: {
    fontFamily: 'System',
    color: '#000000',
    fontStyle: 'italic'
  }
});
