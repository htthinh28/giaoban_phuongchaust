import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, Platform, 
  TouchableOpacity, Modal, TextInput, Linking 
} from 'react-native';
import { MAU_SAC } from '../../../cau-hinh/hang-so-he-thong';
import { layDuLieu, luuDuLieu } from './gb_shared/TienIchLuuTru';

const KPICard = ({ title, value, unit, icon, color, subText }) => (
  <View style={styles.card}>
    <View style={styles.cardHeader}>
      <View style={[styles.iconBox, { backgroundColor: color + '15' }]}>
        <Text style={[styles.icon, { color: color }]}>{icon}</Text>
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
    </View>
    <View style={styles.valueRow}>
      <Text style={[styles.cardValue, { color: color }]}>{value}</Text>
      {unit && <Text style={styles.unit}>{unit}</Text>}
    </View>
    {subText && <Text style={styles.subText}>{subText}</Text>}
  </View>
);

export default function BanTinNoiBac() {
  const [dataTong, setDataTong] = useState({
    ngoaiTru: 0, noiTruSan: 0, noiTruNhi: 0, noiTruDaKhoa: 0,
    goiSanh: 0, goiKham: 0, thongBao: "Đang tải thông báo...",
    truongTuyBien: [], fileDinhKem: null // Thêm State File
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [formData, setFormData] = useState({ ...dataTong });

  const fetchGlobalDashboard = useCallback(async () => {
    try {
      const res = await layDuLieu('GLOBAL_DASHBOARD_SUMMARY', {});
      const mergedData = {
        ngoaiTru: res.ngoaiTru || 0, noiTruSan: res.noiTruSan || 0,
        noiTruNhi: res.noiTruNhi || 0, noiTruDaKhoa: res.noiTruDaKhoa || 0,
        goiSanh: res.goiSanh || 0, goiKham: res.goiKham || 0,
        thongBao: res.thongBao || "Chưa có thông báo mới.",
        truongTuyBien: res.truongTuyBien || [],
        fileDinhKem: res.fileDinhKem || null // Đọc File đính kèm từ Kho
      };
      
      setDataTong(mergedData);
      // Giữ form không bị giật khi đang nhập liệu
      if (!modalVisible) setFormData(mergedData);
    } catch (error) {
      console.error("Lỗi cập nhật Dashboard:", error);
    }
  }, [modalVisible]);

  useEffect(() => {
    fetchGlobalDashboard();
    const timer = setInterval(fetchGlobalDashboard, 3000); // Check mỗi 3s
    return () => clearInterval(timer);
  }, [fetchGlobalDashboard]);

  const themTruongTuyBien = () => setFormData({...formData, truongTuyBien: [...formData.truongTuyBien, { tenTruong: '', giaTri: '', donVi: '' }]});
  const xoaTruongTuyBien = (index) => { const n = [...formData.truongTuyBien]; n.splice(index, 1); setFormData({ ...formData, truongTuyBien: n }); };
  const capNhatTruongTuyBien = (text, index, key) => { const n = [...formData.truongTuyBien]; n[index][key] = text; setFormData({ ...formData, truongTuyBien: n }); };

  const handleLuuSoLieu = async () => {
    try {
      const summaryCu = await layDuLieu('GLOBAL_DASHBOARD_SUMMARY', {});
      const dataToSave = {
        ...summaryCu, // Kế thừa để không xóa mất file đính kèm
        ngoaiTru: Number(formData.ngoaiTru) || 0,
        noiTruSan: Number(formData.noiTruSan) || 0,
        noiTruNhi: Number(formData.noiTruNhi) || 0,
        noiTruDaKhoa: Number(formData.noiTruDaKhoa) || 0,
        goiSanh: Number(formData.goiSanh) || 0,
        goiKham: Number(formData.goiKham) || 0,
        thongBao: formData.thongBao,
        truongTuyBien: formData.truongTuyBien
      };

      await luuDuLieu('GLOBAL_DASHBOARD_SUMMARY', dataToSave);
      setDataTong(dataToSave);
      setModalVisible(false);
    } catch (_error) {
      alert("Lỗi lưu số liệu!");
    }
  };

  const tongNoiTru = Number(dataTong.noiTruSan) + Number(dataTong.noiTruNhi) + Number(dataTong.noiTruDaKhoa);

  return (
    <View style={styles.wrapper}>
      
      {/* THANH THÔNG BÁO VÀ FILE ĐÍNH KÈM */}
      <View style={styles.alertBar}>
        <Text style={styles.alertIcon}>📢</Text>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
          <Text style={styles.alertText} numberOfLines={2}>
            <Text style={{fontWeight: '900'}}>THÔNG BÁO: </Text> {dataTong.thongBao}
          </Text>
          
          {/* ✅ NÚT BẤM XEM FILE ĐÍNH KÈM TRÊN HEADER */}
          {dataTong.fileDinhKem && (
            <TouchableOpacity 
              style={styles.attachmentBadge} 
              onPress={() => {
                if(dataTong.fileDinhKem.uri) Linking.openURL(dataTong.fileDinhKem.uri);
              }}
            >
              <Text style={styles.attachmentText}>📎 Xem {dataTong.fileDinhKem.name}</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity style={styles.btnEdit} onPress={() => { setFormData({...dataTong}); setModalVisible(true); }}>
          <Text style={styles.btnEditText}>✏️ Cập nhật</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollArea}>
        <KPICard title="NGOẠI TRÚ" value={dataTong.ngoaiTru} unit="lượt" icon="🏥" color="#0284C7" subText="Tổng khám trong ngày" />
        <KPICard title="NỘI TRÚ" value={tongNoiTru} unit="BN" icon="🛌" color="#7C3AED" subText={`Sản: ${dataTong.noiTruSan} | Nhi: ${dataTong.noiTruNhi} | ĐK: ${dataTong.noiTruDaKhoa}`} />
        <KPICard title="GÓI SANH" value={dataTong.goiSanh} unit="gói" icon="👶" color="#DB2777" subText="Đăng ký mới" />
        <KPICard title="GÓI KHÁM" value={dataTong.goiKham} unit="gói" icon="📝" color="#16A34A" subText="Tổng quát & tầm soát" />
        {dataTong.truongTuyBien && dataTong.truongTuyBien.map((truong, index) => (
          truong.tenTruong ? <KPICard key={index} title={truong.tenTruong.toUpperCase()} value={truong.giaTri} unit={truong.donVi} icon="✨" color="#EA580C" subText="Chỉ số tùy biến" /> : null
        ))}
      </ScrollView>

      {/* MODAL CẬP NHẬT */}
      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>CẬP NHẬT CHỈ SỐ VẬN HÀNH</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}><Text style={styles.modalCloseX}>✕</Text></TouchableOpacity>
            </View>

            <ScrollView style={{ padding: 20 }}>
              <Text style={styles.inputLabel}>Thông báo (Hiển thị màu xanh dương đậm):</Text>
              <TextInput style={[styles.inputField, { height: 80, textAlignVertical: 'top' }]} multiline value={formData.thongBao} onChangeText={(val) => setFormData({...formData, thongBao: val})} />

              <View style={styles.inputRow}>
                <View style={{flex: 1, marginRight: 10}}><Text style={styles.inputLabel}>Lượt Ngoại trú:</Text><TextInput style={styles.inputField} keyboardType="numeric" value={String(formData.ngoaiTru)} onChangeText={(val) => setFormData({...formData, ngoaiTru: val})} /></View>
                <View style={{flex: 1}}><Text style={styles.inputLabel}>Gói khám mới:</Text><TextInput style={styles.inputField} keyboardType="numeric" value={String(formData.goiKham)} onChangeText={(val) => setFormData({...formData, goiKham: val})} /></View>
              </View>

              <Text style={styles.inputSectionTitle}>CHỈ SỐ NỘI TRÚ THEO KHOA:</Text>
              <View style={styles.inputRow}>
                <View style={{flex: 1, marginRight: 5}}><Text style={styles.inputLabel}>Sản:</Text><TextInput style={styles.inputField} keyboardType="numeric" value={String(formData.noiTruSan)} onChangeText={(val) => setFormData({...formData, noiTruSan: val})} /></View>
                <View style={{flex: 1, marginHorizontal: 5}}><Text style={styles.inputLabel}>Nhi:</Text><TextInput style={styles.inputField} keyboardType="numeric" value={String(formData.noiTruNhi)} onChangeText={(val) => setFormData({...formData, noiTruNhi: val})} /></View>
                <View style={{flex: 1, marginLeft: 5}}><Text style={styles.inputLabel}>Đa khoa:</Text><TextInput style={styles.inputField} keyboardType="numeric" value={String(formData.noiTruDaKhoa)} onChangeText={(val) => setFormData({...formData, noiTruDaKhoa: val})} /></View>
              </View>
              
              <Text style={styles.inputLabel}>Gói sanh mới:</Text><TextInput style={styles.inputField} keyboardType="numeric" value={String(formData.goiSanh)} onChangeText={(val) => setFormData({...formData, goiSanh: val})} />

              <View style={styles.tuyBienSection}>
                <Text style={styles.inputSectionTitle}>TRƯỜNG THÔNG TIN TÙY BIẾN:</Text>
                {formData.truongTuyBien.map((truong, index) => (
                  <View key={index} style={styles.tuyBienRow}>
                    <TextInput style={[styles.inputField, {flex: 2, marginBottom: 0, marginRight: 5}]} placeholder="Tên..." value={truong.tenTruong} onChangeText={(val) => capNhatTruongTuyBien(val, index, 'tenTruong')} />
                    <TextInput style={[styles.inputField, {flex: 1, marginBottom: 0, marginRight: 5}]} placeholder="Giá trị..." value={truong.giaTri} onChangeText={(val) => capNhatTruongTuyBien(val, index, 'giaTri')} />
                    <TextInput style={[styles.inputField, {flex: 1, marginBottom: 0, marginRight: 5}]} placeholder="Đơn vị..." value={truong.donVi} onChangeText={(val) => capNhatTruongTuyBien(val, index, 'donVi')} />
                    <TouchableOpacity style={styles.btnDelete} onPress={() => xoaTruongTuyBien(index)}><Text style={{color: '#FFF', fontWeight: 'bold'}}>X</Text></TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity style={styles.btnAddCustom} onPress={themTruongTuyBien}><Text style={styles.btnAddCustomText}>+ Thêm chỉ số mới</Text></TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.btnSave} onPress={handleLuuSoLieu}><Text style={styles.btnSaveText}>LƯU & ĐỒNG BỘ TOÀN VIỆN</Text></TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', width: '100%', ...Platform.select({ web: { zIndex: 10, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }, default: { elevation: 4 } }) },
  alertBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#EFF6FF', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#DBEAFE' },
  alertIcon: { marginRight: 10, fontSize: 18 },
  alertText: { color: '#1E3A8A', fontSize: 16, fontStyle: 'italic', marginRight: 15 },
  // Style cho cục Badge File Đính kèm
  attachmentBadge: { backgroundColor: '#DBEAFE', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#BFDBFE', marginLeft: 10 },
  attachmentText: { color: '#1D4ED8', fontSize: 13, fontWeight: 'bold' },
  
  btnEdit: { backgroundColor: '#1E3A8A', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, marginLeft: 15 },
  btnEditText: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  scrollArea: { paddingHorizontal: 15, paddingVertical: 15, gap: 15, flexDirection: 'row' },
  card: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#F1F5F9', borderRadius: 8, padding: 15, minWidth: 210 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconBox: { width: 36, height: 36, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  icon: { fontSize: 20 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#000000' },
  valueRow: { flexDirection: 'row', alignItems: 'baseline' },
  cardValue: { fontSize: 30, fontWeight: '900' },
  unit: { fontSize: 16, color: '#000000', marginLeft: 6, fontWeight: '600' },
  subText: { fontSize: 14, color: '#000000', marginTop: 8, fontWeight: '500' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#FFF', width: '90%', maxWidth: 600, borderRadius: 12, maxHeight: '90%' },
  modalHeader: { padding: 20, borderBottomWidth: 1, borderBottomColor: '#E2E8F0', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: MAU_SAC.chinh },
  modalCloseX: { fontSize: 24, color: '#000000', fontWeight: 'bold' },
  inputRow: { flexDirection: 'row', marginBottom: 15 },
  inputLabel: { fontSize: 16, fontWeight: '600', color: '#000000', marginBottom: 8 },
  inputField: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 12, fontSize: 16, color: '#1E293B', backgroundColor: '#F8FAFC', marginBottom: 15 },
  inputSectionTitle: { fontSize: 16, fontWeight: 'bold', color: MAU_SAC.chinh, marginTop: 15, marginBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingBottom: 5 },
  btnSave: { backgroundColor: MAU_SAC.chinh, padding: 18, borderRadius: 8, alignItems: 'center', marginTop: 20 },
  btnSaveText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  tuyBienSection: { backgroundColor: '#F8FAFC', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 15 },
  tuyBienRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  btnDelete: { backgroundColor: '#EF4444', padding: 12, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
  btnAddCustom: { padding: 10, alignItems: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#94A3B8', borderRadius: 6 },
  btnAddCustomText: { fontSize: 16, color: '#000000', fontWeight: '600' }
});

