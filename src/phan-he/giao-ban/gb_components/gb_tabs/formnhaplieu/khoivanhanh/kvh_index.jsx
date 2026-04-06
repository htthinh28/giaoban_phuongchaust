/**
 * FILE: kvh_index.jsx — Index Khối Vận hành
 * SỬA LỖI #7: import './Maketing' → import './maketing'
 * Lỗi case-sensitive trên Linux/Mac khiến app crash khi chọn tab Marketing.
 */
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { MAU_SAC } from '../../../../../../cau-hinh/hang-so-he-thong';
import { luuDuLieu, layDuLieu } from '../../../gb_shared/TienIchLuuTru';

import AnNinh          from './anninh';
import BuongPhong      from './buongphong';
import ChamSocKhachHang from './chamsockhachhang';
import DieuDuong       from './dieuduong';
import HanhChinhNhanSu from './hanhchinhnhansu';
import KeHoachTongHop  from './kehoachtonghop';
import LamSach         from './lamsach';
import PhongMarketing  from './maketing';        // ✅ Sửa: 'm' thường
import QuanLyChatLuong from './quanlychatluong';
import TaiChinhKeToan  from './taichinhketoan';
import VatTuThietBi    from './vattuthietbi';

const DANH_SACH_KVH = [
  'An ninh', 'Buồng phòng', 'Chăm sóc khách hàng', 'Điều dưỡng',
  'Hành chính nhân sự', 'Kế hoạch tổng hợp', 'Làm sạch',
  'Marketing', 'Quản lý chất lượng', 'Vật tư thiết bị'
  , 'Tài chính kế toán'
];

const STORAGE_KEY_KVH = 'KVH_ACTIVE_TAB_PC';
const COLOR_PRIMARY   = MAU_SAC?.chinh || '#E3007B';

export default function KvhIndex() {
  const [selectedKhoa, setSelectedKhoa] = useState(DANH_SACH_KVH[0]);

  
  useEffect(() => {
    let mounted = true;

    const restoreSelectedKhoa = async () => {
      const saved = await Promise.resolve(layDuLieu(STORAGE_KEY_KVH, DANH_SACH_KVH[0]));
      if (mounted && typeof saved === 'string' && DANH_SACH_KVH.includes(saved)) {
        setSelectedKhoa(saved);
      }
    };

    restoreSelectedKhoa();
    return () => {
      mounted = false;
    };
  }, []);
  useEffect(() => {
    luuDuLieu(STORAGE_KEY_KVH, selectedKhoa);
  }, [selectedKhoa]);

  const renderContent = () => {
    switch (selectedKhoa) {
      case 'An ninh':               return <AnNinh />;
      case 'Buồng phòng':           return <BuongPhong />;
      case 'Chăm sóc khách hàng':   return <ChamSocKhachHang />;
      case 'Điều dưỡng':            return <DieuDuong />;
      case 'Hành chính nhân sự':    return <HanhChinhNhanSu />;
      case 'Kế hoạch tổng hợp':     return <KeHoachTongHop />;
      case 'Làm sạch':              return <LamSach />;
      case 'Marketing':             return <PhongMarketing />;
      case 'Quản lý chất lượng':    return <QuanLyChatLuong />;
      case 'Tài chính kế toán':     return <TaiChinhKeToan />;
      case 'Vật tư thiết bị':       return <VatTuThietBi />;
      default:                      return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* Thanh tab ngang */}
      <View style={styles.tabNav}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {DANH_SACH_KVH.map(khoa => {
            const isActive = selectedKhoa === khoa;
            return (
              <TouchableOpacity
                key={khoa}
                style={[styles.tabBtn, isActive && styles.tabBtnActive]}
                onPress={() => setSelectedKhoa(khoa)}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {khoa}
                </Text>
                {isActive && <View style={styles.activeIndicator} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
      {/* Nội dung phòng ban */}
      <View style={{ flex: 1 }}>
        {renderContent()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  tabNav: {
    backgroundColor: '#FFF', paddingVertical: 10, paddingHorizontal: 15,
    borderBottomWidth: 1, borderColor: '#E2E8F0', elevation: 3, zIndex: 10
  },
  tabBtn: {
    paddingHorizontal: 18, paddingVertical: 12, marginHorizontal: 4,
    borderRadius: 8, backgroundColor: '#F1F5F9',
    borderWidth: 1, borderColor: '#E2E8F0', position: 'relative'
  },
  tabBtnActive: { backgroundColor: '#FFF', borderColor: COLOR_PRIMARY },
  tabText: { fontFamily: 'System', fontWeight: 'bold', color: '#000000', fontSize: 13 },
  tabTextActive: { color: COLOR_PRIMARY },
  activeIndicator: {
    position: 'absolute', bottom: -1, left: '20%', right: '20%',
    height: 3, backgroundColor: COLOR_PRIMARY,
    borderTopLeftRadius: 3, borderTopRightRadius: 3
  }
});

