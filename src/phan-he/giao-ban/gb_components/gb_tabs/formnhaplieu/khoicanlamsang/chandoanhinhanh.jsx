import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { layDuLieu, luuDuLieu } from '../../../gb_shared/TienIchLuuTru';
import { saveDashboardMetricForDate, DASHBOARD_METRIC_KEY } from '../../../gb_shared/DashboardMetricStore';
import {
  HUDDLE_PILLAR_KEY,
  createNotes,
  createSummaryItems,
  saveHuddleSubmissionForDate,
} from '../../../gb_shared/HuddleStore.jsx';

// 1. Danh mục trạng thái máy móc (Flags) - Đã bổ sung "Bình thường"
const MACHINE_FLAGS = [
  { id: 'BINHTHUONG', label: 'Bình thường', color: '#10B981' }, // Xanh lá
  { id: 'LOI', label: 'Máy lỗi', color: '#DC2626' },
  { id: 'BAODUONG', label: 'Bảo dưỡng', color: '#EA580C' },
  { id: 'BAOHANH', label: 'Bảo hành', color: '#2563EB' },
  { id: 'HU_CHO_MUA', label: 'Máy hư chờ mua mới', color: '#7C3AED' }
];

const STORAGE_KEY_CDHA = 'GB_KCLS_CDHA_REPORT';

export default function KhoaChanDoanHinhAnh() {
  // =========================================================================
  // 1. STATE: QUẢN LÝ DANH MỤC MÁY (CHO PHÉP THÊM TÙY BIẾN)
  // =========================================================================
  const [danhMucMayHeThong, setDanhMucMayHeThong] = useState([
    "Máy CT 32 lát cắt", "Máy X-Quang KTS", "Máy Siêu âm 4D", "Máy Đo loãng xương"
  ]);
  const [newMachineName, setNewMachineName] = useState('');

  const handleAddMachineToCatalog = () => {
    if (!newMachineName.trim()) return;
    if (danhMucMayHeThong.includes(newMachineName.trim())) {
      Alert.alert("Thông báo", "Tên máy này đã có trong danh sách.");
      return;
    }
    setDanhMucMayHeThong([...danhMucMayHeThong, newMachineName.trim()]);
    setNewMachineName('');
  };

  // =========================================================================
  // 2. STATE: THỐNG KÊ CHỈ SỐ ĐỘNG (BỔ SUNG CÁC CHỈ SỐ MỚI)
  // =========================================================================
  const [statsList, setStatsList] = useState([
    { id: '1', label: 'CT Scanner 32 slides', value: 0 },
    { id: '2', label: 'Chụp X quang KTS', value: 0 },
    { id: '3', label: 'Siêu âm', value: 0 },
    { id: '4', label: 'Đo loãng xương', value: 0 },
  ]);
  const [newStatLabel, setNewStatLabel] = useState('');

  // =========================================================================
  // 3. STATE: DỮ LIỆU GIAO BAN KHÁC
  // =========================================================================
  const [caTruc, setCaTruc] = useState({ ngayBS: '', ngayDD: '', demBS: '', demDD: '' });
  const [danhSachMayBaoCao, setDanhSachMayBaoCao] = useState([{ id: 1, tenMay: "", tinhTrang: ['BINHTHUONG'] }]);
  const [thongBao, setThongBao] = useState({ vien: '', khoa: '' });
  const [yKien, setYKien] = useState('');
  const [huddleReport, setHuddleReport] = useState({ highlight: '', risk: '', support: '' });

  useEffect(() => {
    const saved = layDuLieu(STORAGE_KEY_CDHA, null);
    if (!saved || typeof saved !== 'object') return;

    if (Array.isArray(saved.danhMucMayHeThong) && saved.danhMucMayHeThong.length > 0) {
      setDanhMucMayHeThong(saved.danhMucMayHeThong);
    }
    if (Array.isArray(saved.statsList) && saved.statsList.length > 0) {
      setStatsList(saved.statsList);
    }
    if (saved.caTruc && typeof saved.caTruc === 'object') {
      setCaTruc((prev) => ({ ...prev, ...saved.caTruc }));
    }
    if (Array.isArray(saved.danhSachMayBaoCao) && saved.danhSachMayBaoCao.length > 0) {
      setDanhSachMayBaoCao(saved.danhSachMayBaoCao);
    }
    if (saved.thongBao && typeof saved.thongBao === 'object') {
      setThongBao((prev) => ({ ...prev, ...saved.thongBao }));
    }
    if (typeof saved.yKien === 'string') {
      setYKien(saved.yKien);
    }
    if (saved.huddleReport && typeof saved.huddleReport === 'object') {
      setHuddleReport((prev) => ({ ...prev, ...saved.huddleReport }));
    }
  }, []);

  // =========================================================================
  // 4. LOGIC XỬ LÝ
  // =========================================================================
  
  // Tính tổng số ca thực hiện
  const tongSoCa = statsList.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);

  const handleUpdateStatValue = (id, val) => {
    const cleanVal = val.replace(/[^0-9]/g, '');
    setStatsList(statsList.map(item => item.id === id ? { ...item, value: cleanVal } : item));
  };

  const handleAddStatRow = () => {
    if (!newStatLabel.trim()) return;
    setStatsList([...statsList, { id: Date.now().toString(), label: newStatLabel.trim(), value: 0 }]);
    setNewStatLabel('');
  };

  const handleRemoveStat = (id) => {
    setStatsList(statsList.filter(item => item.id !== id));
  };

  const toggleMachineFlag = (mId, flagId) => {
    setDanhSachMayBaoCao(danhSachMayBaoCao.map(m => {
      if (m.id === mId) {
        const currentFlags = m.tinhTrang || [];
        return {
          ...m,
          tinhTrang: currentFlags.includes(flagId) ? currentFlags.filter(f => f !== flagId) : [...currentFlags, flagId]
        };
      }
      return m;
    }));
  };
  const handleSyncData = async () => {
    try {
      const payload = {
        khoa: 'ChanDoanHinhAnh',
        capNhatLuc: new Date().toISOString(),
        tongSoCa,
        caTruc,
        statsList,
        danhMucMayHeThong,
        danhSachMayBaoCao,
        thongBao,
        yKien,
        huddleReport,
      };

      await Promise.resolve(luuDuLieu(STORAGE_KEY_CDHA, payload));
      await saveDashboardMetricForDate(DASHBOARD_METRIC_KEY.CHAN_DOAN_HINH_ANH_TONG_CA, tongSoCa);
      await saveHuddleSubmissionForDate({
        departmentId: 'CHAN_DOAN_HINH_ANH',
        departmentName: 'Khoa Chẩn đoán hình ảnh',
        pillarKey: HUDDLE_PILLAR_KEY.VAN_HANH_XUAT_SAC,
        title: 'Báo cáo vận hành Chẩn đoán hình ảnh',
        reportedAt: payload.capNhatLuc,
        summaryItems: createSummaryItems([
          { label: 'Tổng số ca thực hiện', value: tongSoCa.toLocaleString('vi-VN') },
          { label: 'Máy bất thường', value: danhSachMayBaoCao.filter((item) => (item.tinhTrang || []).some((flag) => flag !== 'BINHTHUONG')).length.toLocaleString('vi-VN') },
          { label: 'Thông báo khoa', value: thongBao.khoa ? 'Có cập nhật' : 'Chưa ghi nhận' },
          { label: 'Ý kiến / đề xuất', value: yKien ? 'Có cập nhật' : 'Chưa ghi nhận', tone: yKien ? 'danger' : '' },
        ]),
        notes: createNotes([
          huddleReport.highlight ? `Nội dung nổi bật Huddle: ${huddleReport.highlight}` : '',
          huddleReport.risk ? `Rủi ro / tồn đọng cần theo dõi: ${huddleReport.risk}` : '',
          huddleReport.support ? `Đề xuất / hỗ trợ cần điều phối: ${huddleReport.support}` : '',
        ]),
        sourcePayload: payload,
      });

      Alert.alert('Th\u00e0nh c\u00f4ng', ' Đã lưu và đồng bộ báo cáo Chẩn đoán hình ảnh.');
    } catch (_error) {
      Alert.alert('Lỗi', 'Không thể lưu dữ liệu Chẩn đoán hình ảnh.');
    }
  };
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.formHeader}>
        <Text style={styles.formTitle}>BÁO CÁO: KHOA CHẨN ĐOÁN HÌNH ẢNH</Text>
      </View>

      {/* SECTION I: THÀNH PHẦN CA TRỰC */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>I. THÀNH PHẦN CA TRỰC</Text>
        <View style={styles.caTrucRow}>
          <View style={styles.caTrucCol}>
            <Text style={styles.caSubTitle}>☀️ TRỰC NGÀY</Text>
            <View style={styles.inputGroupShift}><Text style={styles.miniLabelShift}>Bác sĩ:</Text><TextInput style={styles.textInputShift} value={caTruc.ngayBS} onChangeText={t => setCaTruc({...caTruc, ngayBS: t})} placeholder="Tên BS..." /></View>
            <View style={styles.inputGroupShift}><Text style={styles.miniLabelShift}>KTV/ĐD:</Text><TextInput style={styles.textInputShift} value={caTruc.ngayDD} onChangeText={t => setCaTruc({...caTruc, ngayDD: t})} placeholder="Tên KTV..." /></View>
          </View>
          <View style={[styles.caTrucCol, {borderLeftWidth: 1, borderLeftColor: '#E2E8F0', paddingLeft: 15}]}>
            <Text style={styles.caSubTitle}>🌙 TRỰC ĐÊM</Text>
            <View style={styles.inputGroupShift}><Text style={styles.miniLabelShift}>Bác sĩ:</Text><TextInput style={styles.textInputShift} value={caTruc.demBS} onChangeText={t => setCaTruc({...caTruc, demBS: t})} placeholder="Tên BS..." /></View>
            <View style={styles.inputGroupShift}><Text style={styles.miniLabelShift}>KTV/ĐD:</Text><TextInput style={styles.textInputShift} value={caTruc.demDD} onChangeText={t => setCaTruc({...caTruc, demDD: t})} placeholder="Tên KTV..." /></View>
          </View>
        </View>
      </View>

      {/* SECTION II: THỐNG KÊ SỐ CA & TÌNH TRẠNG THIẾT BỊ */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>II. THỐNG KÊ SỐ CA & TÌNH TRẠNG THIẾT BỊ</Text>
        
        {/* HIỂN THỊ TỔNG SỐ CA CHỮ LỚN HỒNG CÁNH SEN */}
        <View style={styles.totalHighlightBox}>
          <Text style={styles.totalHighlightLabel}>TỔNG SỐ CA THỰC HIỆN TRONG CA</Text>
          <Text style={styles.totalHighlightValue}>{tongSoCa}</Text>
        </View>

        {/* DANH SÁCH CHỈ SỐ NHẬP LIỆU ĐỘNG */}
        <View style={styles.statsGrid}>
          {statsList.map((item) => (
            <View key={item.id} style={styles.statItem}>
              <View style={styles.statHeaderRow}>
                <Text style={styles.labelStat}>{item.label}</Text>
                <TouchableOpacity onPress={() => handleRemoveStat(item.id)}><Text style={styles.btnDelStat}>×</Text></TouchableOpacity>
              </View>
              <TextInput 
                style={styles.numInputDynamic} 
                keyboardType="numeric" 
                value={String(item.value)} 
                onChangeText={(v) => handleUpdateStatValue(item.id, v)} 
              />
            </View>
          ))}
        </View>

        {/* FORM THÊM CHỈ SỐ MỚI */}
        <View style={styles.addStatBox}>
          <TextInput 
            style={styles.catalogInput} 
            placeholder="Tên chỉ số mới (VD: Siêu âm Doppler)..." 
            value={newStatLabel} 
            onChangeText={setNewStatLabel} 
          />
          <TouchableOpacity style={styles.btnConfirmAdd} onPress={handleAddStatRow}>
            <Text style={styles.btnTextWhite}>+ Thêm chỉ số</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        {/* QUẢN LÝ DANH MỤC MÁY */}
        <View style={styles.catalogManager}>
          <Text style={styles.miniLabelBold}>+ QUẢN LÝ DANH MỤC MÁY HỆ THỐNG:</Text>
          <View style={styles.addCatalogRow}>
            <TextInput style={styles.catalogInput} placeholder="Tên máy mới..." value={newMachineName} onChangeText={setNewMachineName} />
            <TouchableOpacity style={[styles.btnConfirmAdd, {backgroundColor: '#64748B'}]} onPress={handleAddMachineToCatalog}>
              <Text style={styles.btnTextWhite}>Nạp vào List</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.subSectionTitle}>🛠 BÁO CÁO TÌNH TRẠNG MÁY (GẮN CỜ):</Text>
        {danhSachMayBaoCao.map((item, index) => (
          <View key={item.id} style={styles.machineCard}>
            <View style={styles.machineHeader}>
              <Text style={styles.machineNumber}>#{index + 1}</Text>
              <select 
                style={styles.htmlSelect} 
                value={item.tenMay} 
                onChange={(e) => setDanhSachMayBaoCao(danhSachMayBaoCao.map(m => m.id === item.id ? {...m, tenMay: e.target.value} : m))}
              >
                <option value="">-- Chọn máy trong danh mục --</option>
                {danhMucMayHeThong.map(name => <option key={name} value={name}>{name}</option>)}
              </select>
              <TouchableOpacity onPress={() => setDanhSachMayBaoCao(danhSachMayBaoCao.filter(m => m.id !== item.id))}>
                <Text style={{color: '#EF4444', fontWeight: 'bold'}}>Xóa</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.flagRow}>
              {MACHINE_FLAGS.map(flag => (
                <TouchableOpacity 
                  key={flag.id} 
                  style={[styles.flagBtn, item.tinhTrang.includes(flag.id) && { backgroundColor: flag.color, borderColor: flag.color }]}
                  onPress={() => toggleMachineFlag(item.id, flag.id)}
                >
                  <Text style={[styles.flagText, item.tinhTrang.includes(flag.id) && { color: '#FFF' }]}>{flag.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
        <TouchableOpacity style={styles.btnAddRow} onPress={() => setDanhSachMayBaoCao([...danhSachMayBaoCao, { id: Date.now(), tenMay: '', tinhTrang: ['BINHTHUONG'] }])}>
          <Text style={styles.btnTextBlue}>+ Thêm dòng báo cáo thiết bị</Text>
        </TouchableOpacity>
      </View>

      {/* SECTION III & IV: THÔNG BÁO & Ý KIẾN */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>III. THÔNG BÁO</Text>
        <TextInput style={styles.textAreaLong} multiline value={thongBao.vien} onChangeText={t => setThongBao({...thongBao, vien: t})} placeholder="Thông báo viện..." />
        <TextInput style={[styles.textAreaLong, {marginTop: 10}]} multiline value={thongBao.khoa} onChangeText={t => setThongBao({...thongBao, khoa: t})} placeholder="Thông báo khoa..." />
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>IV. Ý KIẾN THẢO LUẬN / GÓP Ý / DẶN DÒ</Text>
        <TextInput style={[styles.textAreaLong, {minHeight: 100}]} multiline value={yKien} onChangeText={setYKien} placeholder="..." />
      </View>

      <View style={[styles.sectionCard, styles.huddleCard]}>
        <Text style={[styles.sectionTitle, styles.huddleTitle]}>V. HUDDLE TẬP ĐOÀN - TRỤ CỘT VẬN HÀNH XUẤT SẮC</Text>
        <TextInput style={styles.huddleInput} multiline value={huddleReport.highlight} onChangeText={(text) => setHuddleReport((prev) => ({ ...prev, highlight: text }))} placeholder="Nội dung nổi bật cần báo cáo lên Huddle..." />
        <TextInput style={[styles.huddleInput, { marginTop: 10 }]} multiline value={huddleReport.risk} onChangeText={(text) => setHuddleReport((prev) => ({ ...prev, risk: text }))} placeholder="Rủi ro / tồn đọng cần theo dõi trên Huddle..." />
        <TextInput style={[styles.huddleInput, { marginTop: 10 }]} multiline value={huddleReport.support} onChangeText={(text) => setHuddleReport((prev) => ({ ...prev, support: text }))} placeholder="Đề xuất / hỗ trợ cần điều phối từ BGĐ hoặc liên khoa..." />
      </View>

      <TouchableOpacity style={styles.btnSubmit} onPress={handleSyncData}>
        <Text style={styles.btnTextSubmit}>💾 XÁC NHẬN BÁO CÁO</Text>
      </TouchableOpacity>
      <View style={{ height: 50 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', padding: 20, margin: 20, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', elevation: 2 },
  formHeader: { borderBottomWidth: 2, borderBottomColor: '#E3007B', paddingBottom: 15, marginBottom: 20 },
  formTitle: { fontFamily: 'System', fontSize: 20, fontWeight: 'bold', color: '#1E293B' },
  sectionCard: { backgroundColor: '#F8FAFC', padding: 18, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 20 },
  sectionTitle: { fontFamily: 'System', fontSize: 15, fontWeight: 'bold', color: '#0369A1', marginBottom: 15, textTransform: 'uppercase' },
  
  // Tổng số ca (Hồng cánh sen)
  totalHighlightBox: { backgroundColor: '#FFF', padding: 20, borderRadius: 12, borderWidth: 2, borderColor: '#FCE7F3', alignItems: 'center', marginBottom: 25, shadowColor: '#DB2777', shadowOpacity: 0.1, elevation: 3 },
  totalHighlightLabel: { fontSize: 14, fontWeight: 'bold', color: '#000000', letterSpacing: 1 },
  totalHighlightValue: { fontSize: 42, fontWeight: '900', color: '#DB2777', marginTop: 5 }, // Lotus Pink

  // Stats Grid
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statItem: { width: '31%', minWidth: 120, backgroundColor: '#FFF', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' },
  statHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  labelStat: { fontSize: 12, fontWeight: 'bold', color: '#000000' },
  btnDelStat: { color: '#EF4444', fontWeight: 'bold', fontSize: 18, paddingHorizontal: 5 },
  numInputDynamic: { borderBottomWidth: 2, borderColor: '#E2E8F0', padding: 5, fontSize: 20, fontWeight: 'bold', textAlign: 'center', color: '#1E293B' },
  
  addStatBox: { flexDirection: 'row', gap: 10, marginTop: 15, backgroundColor: '#FFF', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0' },
  
  divider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 25 },
  caTrucRow: { flexDirection: 'row', gap: 10 },
  caTrucCol: { flex: 1 },
  caSubTitle: { fontSize: 13, fontWeight: 'bold', color: '#B45309', marginBottom: 10 },
  inputGroupShift: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  miniLabelShift: { fontSize: 12, width: 65, color: '#000000' },
  textInputShift: { flex: 1, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', padding: 4, borderRadius: 4 },
  
  catalogManager: { marginBottom: 20 },
  addCatalogRow: { flexDirection: 'row', gap: 10, marginTop: 5 },
  catalogInput: { flex: 1, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', padding: 8, borderRadius: 4, fontSize: 13 },
  btnConfirmAdd: { backgroundColor: '#0369A1', paddingHorizontal: 15, borderRadius: 6, justifyContent: 'center' },
  
  machineCard: { backgroundColor: '#FFF', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1', marginBottom: 12 },
  machineHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  machineNumber: { fontWeight: '900', color: '#000000' },
  htmlSelect: { flex: 1, padding: 8, borderRadius: 4, border: '1px solid #CBD5E1', marginHorizontal: 10 },
  flagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  flagBtn: { borderWidth: 1, borderColor: '#CBD5E1', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15 },
  flagText: { fontSize: 11, fontWeight: 'bold', color: '#000000' },
  
  textAreaLong: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 12, fontSize: 14, textAlignVertical: 'top' },
  huddleCard: { borderColor: '#F9A8D4', backgroundColor: '#FFF7FB' },
  huddleTitle: { color: '#BE185D' },
  huddleInput: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#F9A8D4', borderRadius: 8, padding: 12, minHeight: 84, textAlignVertical: 'top', fontSize: 14, fontFamily: 'System' },
  btnAddRow: { alignSelf: 'center', padding: 10, backgroundColor: '#F1F5F9', borderRadius: 6, marginTop: 5 },
  btnTextBlue: { color: '#0369A1', fontWeight: 'bold' },
  btnSubmit: { backgroundColor: '#E3007B', paddingVertical: 20, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  btnTextSubmit: { color: '#FFF', fontWeight: 'bold', fontSize: 18 },
  btnTextWhite: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  subSectionTitle: { fontSize: 13, fontWeight: 'bold', color: '#1E293B', marginBottom: 12 },
  miniLabelBold: { fontSize: 13, fontWeight: 'bold', color: '#000000', marginBottom: 8 }
});
