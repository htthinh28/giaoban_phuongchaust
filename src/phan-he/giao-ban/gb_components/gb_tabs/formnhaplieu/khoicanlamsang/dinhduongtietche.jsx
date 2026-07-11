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

// 1. Danh mục trạng thái thiết bị (Flags)
const MACHINE_FLAGS = [
  { id: 'BINHTHUONG', label: 'Bình thường', color: '#10B981' }, // Xanh lá
  { id: 'LOI', label: 'Máy lỗi/Sự cố', color: '#DC2626' },
  { id: 'BAODUONG', label: 'Bảo dưỡng', color: '#EA580C' },
  { id: 'BAOHANH', label: 'Bảo hành', color: '#2563EB' },
  { id: 'HU_CHO_MUA', label: 'Hư chờ mua mới', color: '#7C3AED' }
];

const STORAGE_KEY_DINH_DUONG = 'GB_KCLS_DINH_DUONG_REPORT';

const toNumber = (value) => Number(value) || 0;

export default function KhoaDinhDuongTietChe() {
  // =========================================================================
  // 1. STATE: QUẢN LÝ DANH MỤC THIẾT BỊ NHÀ BẾP/KHOA (CHO PHÉP THÊM TÙY BIẾN)
  // =========================================================================
  const [danhMucMayHeThong, setDanhMucMayHeThong] = useState([
    "Hệ thống tủ cơm công nghiệp", "Tủ lưu mẫu thực phẩm", "Máy rửa bát công nghiệp", "Xe đẩy hâm nóng thức ăn", "Máy đo chỉ số InBody"
  ]);
  const [newMachineName, setNewMachineName] = useState('');

  const handleAddMachineToCatalog = () => {
    if (!newMachineName.trim()) return;
    if (danhMucMayHeThong.includes(newMachineName.trim())) {
      Alert.alert("Thông báo", "Thiết bị này đã có trong danh sách.");
      return;
    }
    setDanhMucMayHeThong([...danhMucMayHeThong, newMachineName.trim()]);
    setNewMachineName('');
  };

  // =========================================================================
  // 2. STATE: THỐNG KÊ CHỈ SỐ DINH DƯỠNG ĐỘNG
  // =========================================================================
  const [statsList, setStatsList] = useState([
    { id: '1', label: 'Suất ăn bệnh lý', value: 0 },
    { id: '2', label: 'Suất ăn thường', value: 0 },
    { id: '3', label: 'Sàng lọc dinh dưỡng (24h)', value: 0 },
    { id: '4', label: 'Khám & Tư vấn dinh dưỡng', value: 0 },
    { id: '5', label: 'Suất ăn nhân viên', value: 0 }
  ]);
  const [newStatLabel, setNewStatLabel] = useState('');

  // Tính tổng số lượng thực hiện (Suất ăn + Lượt khám)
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

  // =========================================================================
  // 3. STATE: DỮ LIỆU GIAO BAN KHÁC
  // =========================================================================
  const [caTruc, setCaTruc] = useState({ ngayBS: '', ngayDD: '', demBS: '', demDD: '' });
  const [danhSachMayBaoCao, setDanhSachMayBaoCao] = useState([{ id: 1, tenMay: "", tinhTrang: ['BINHTHUONG'] }]);
  const [thongBao, setThongBao] = useState({ vien: '', khoa: '' });
  const [yKien, setYKien] = useState('');
  const [huddleReport, setHuddleReport] = useState({ highlight: '', risk: '', support: '' });

  useEffect(() => {
    const saved = layDuLieu(STORAGE_KEY_DINH_DUONG, null);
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
        khoa: 'DinhDuongTietChe',
        capNhatLuc: new Date().toISOString(),
        tongSoSuatAn: tongSoCa,
        caTruc,
        statsList,
        danhMucMayHeThong,
        danhSachMayBaoCao,
        thongBao,
        yKien,
        huddleReport,
      };

      await Promise.resolve(luuDuLieu(STORAGE_KEY_DINH_DUONG, payload));
      await saveDashboardMetricForDate(DASHBOARD_METRIC_KEY.DINH_DUONG_TONG_SUAT_AN, tongSoCa);
      await saveHuddleSubmissionForDate({
        departmentId: 'DINH_DUONG_TIET_CHE',
        departmentName: 'Khoa Dinh dưỡng và tiết chế',
        pillarKey: HUDDLE_PILLAR_KEY.VAN_HANH_XUAT_SAC,
        title: 'Báo cáo vận hành Dinh dưỡng và tiết chế',
        reportedAt: payload.capNhatLuc,
        summaryItems: createSummaryItems([
          { label: 'Tổng suất ăn / lượt tư vấn', value: tongSoCa.toLocaleString('vi-VN') },
          { label: 'Sàng lọc dinh dưỡng 24h', value: toNumber(statsList.find((item) => item.label === 'Sàng lọc dinh dưỡng (24h)')?.value).toLocaleString('vi-VN') },
          { label: 'Thiết bị bất thường', value: danhSachMayBaoCao.filter((item) => (item.tinhTrang || []).some((flag) => flag !== 'BINHTHUONG')).length.toLocaleString('vi-VN') },
          { label: 'Thông báo khoa', value: thongBao.khoa ? 'Có cập nhật' : 'Chưa ghi nhận' },
        ]),
        notes: createNotes([
          huddleReport.highlight ? `Nội dung nổi bật Huddle: ${huddleReport.highlight}` : '',
          huddleReport.risk ? `Rủi ro / tồn đọng cần theo dõi: ${huddleReport.risk}` : '',
          huddleReport.support ? `Đề xuất / hỗ trợ cần điều phối: ${huddleReport.support}` : '',
        ]),
        sourcePayload: payload,
      });

      Alert.alert('Th\u00e0nh c\u00f4ng', ' Đã lưu và đồng bộ báo cáo khoa Dinh dưỡng và tiết chế.');
    } catch (_error) {
      Alert.alert('Lỗi', 'Không thể lưu dữ liệu khoa Dinh dưỡng và tiết chế.');
    }
  };
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.formHeader}>
        <Text style={styles.formTitle}>BÁO CÁO: KHOA DINH DƯỠNG VÀ TIẾT CHẾ</Text>
      </View>

      {/* SECTION I: THÀNH PHẦN CA TRỰC */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>I. THÀNH PHẦN CA TRỰC</Text>
        <View style={styles.caTrucRow}>
          <View style={styles.caTrucCol}>
            <Text style={styles.caSubTitle}>☀️ TRỰC NGÀY</Text>
            <View style={styles.inputGroupShift}><Text style={styles.miniLabelShift}>Bác sĩ/Tiết chế:</Text><TextInput style={styles.textInputShift} value={caTruc.ngayBS} onChangeText={t => setCaTruc({...caTruc, ngayBS: t})} placeholder="Tên BS..." /></View>
            <View style={styles.inputGroupShift}><Text style={styles.miniLabelShift}>Nhân viên bếp:</Text><TextInput style={styles.textInputShift} value={caTruc.ngayDD} onChangeText={t => setCaTruc({...caTruc, ngayDD: t})} placeholder="Tên NV..." /></View>
          </View>
          <View style={[styles.caTrucCol, {borderLeftWidth: 1, borderLeftColor: '#E2E8F0', paddingLeft: 15}]}>
            <Text style={styles.caSubTitle}>🌙 TRỰC ĐÊM</Text>
            <View style={styles.inputGroupShift}><Text style={styles.miniLabelShift}>Bác sĩ/Tiết chế:</Text><TextInput style={styles.textInputShift} value={caTruc.demBS} onChangeText={t => setCaTruc({...caTruc, demBS: t})} placeholder="Tên BS..." /></View>
            <View style={styles.inputGroupShift}><Text style={styles.miniLabelShift}>Nhân viên bếp:</Text><TextInput style={styles.textInputShift} value={caTruc.demDD} onChangeText={t => setCaTruc({...caTruc, demDD: t})} placeholder="Tên NV..." /></View>
          </View>
        </View>
      </View>

      {/* SECTION II: THỐNG KÊ SUẤT ĂN & THIẾT BỊ */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>II. THỐNG KÊ SUẤT ĂN & TÌNH TRẠNG THIẾT BỊ</Text>
        
        {/* HIỂN THỊ TỔNG SỐ CA CHỮ LỚN HỒNG CÁNH SEN */}
        <View style={styles.totalHighlightBox}>
          <Text style={styles.totalHighlightLabel}>TỔNG SUẤT ĂN / LƯỢT TƯ VẤN TRONG CA</Text>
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
            placeholder="Thêm chỉ số mới (VD: Suất ăn đặc biệt)..." 
            value={newStatLabel} 
            onChangeText={setNewStatLabel} 
          />
          <TouchableOpacity style={styles.btnConfirmAdd} onPress={handleAddStatRow}>
            <Text style={styles.btnTextWhite}>+ Thêm nhóm</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        {/* QUẢN LÝ DANH MỤC THIẾT BỊ KHOA DINH DƯỠNG */}
        <View style={styles.catalogManager}>
          <Text style={styles.miniLabelBold}>+ QUẢN LÝ DANH MỤC THIẾT BỊ DINH DƯỠNG:</Text>
          <View style={styles.addCatalogRow}>
            <TextInput style={styles.catalogInput} placeholder="Tên thiết bị mới (VD: Hệ thống lọc nước)..." value={newMachineName} onChangeText={setNewMachineName} />
            <TouchableOpacity style={[styles.btnConfirmAdd, {backgroundColor: '#64748B'}]} onPress={handleAddMachineToCatalog}>
              <Text style={styles.btnTextWhite}>Nạp vào List</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.subSectionTitle}>🛠 BÁO CÁO TÌNH TRẠNG THIẾT BỊ (GẮN CỜ):</Text>
        {danhSachMayBaoCao.map((item, index) => (
          <View key={item.id} style={styles.machineCard}>
            <View style={styles.machineHeader}>
              <Text style={styles.machineNumber}>#{index + 1}</Text>
              <select 
                style={styles.htmlSelect} 
                value={item.tenMay} 
                onChange={(e) => setDanhSachMayBaoCao(danhSachMayBaoCao.map(m => m.id === item.id ? {...m, tenMay: e.target.value} : m))}
              >
                <option value="">-- Chọn thiết bị trong danh mục --</option>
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
        <TextInput style={styles.textAreaLong} multiline value={thongBao.vien} onChangeText={t => setThongBao({...thongBao, vien: t})} placeholder="Thông báo viện/tập đoàn..." />
        <TextInput style={[styles.textAreaLong, {marginTop: 10}]} multiline value={thongBao.khoa} onChangeText={t => setThongBao({...thongBao, khoa: t})} placeholder="Thông báo khoa (thực phẩm, nhà cung cấp, kiểm soát nhiễm khuẩn)..." />
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>IV. Ý KIẾN THẢO LUẬN / GÓP Ý / DẶN DÒ</Text>
        <TextInput style={[styles.textAreaLong, {minHeight: 100}]} multiline value={yKien} onChangeText={setYKien} placeholder="Dặn dò ca trực về suất ăn đặc biệt hoặc ghi nhận góp ý từ bệnh nhân..." />
      </View>

      <View style={[styles.sectionCard, styles.huddleCard]}>
        <Text style={[styles.sectionTitle, styles.huddleTitle]}>V. HUDDLE TẬP ĐOÀN - TRỤ CỘT VẬN HÀNH XUẤT SẮC</Text>
        <TextInput style={styles.huddleInput} multiline value={huddleReport.highlight} onChangeText={(text) => setHuddleReport((prev) => ({ ...prev, highlight: text }))} placeholder="Nội dung nổi bật cần báo cáo lên Huddle..." />
        <TextInput style={[styles.huddleInput, { marginTop: 10 }]} multiline value={huddleReport.risk} onChangeText={(text) => setHuddleReport((prev) => ({ ...prev, risk: text }))} placeholder="Rủi ro / tồn đọng cần theo dõi trên Huddle..." />
        <TextInput style={[styles.huddleInput, { marginTop: 10 }]} multiline value={huddleReport.support} onChangeText={(text) => setHuddleReport((prev) => ({ ...prev, support: text }))} placeholder="Đề xuất / hỗ trợ cần điều phối từ BGĐ hoặc liên khoa..." />
      </View>

      <TouchableOpacity style={styles.btnSubmit} onPress={handleSyncData}>
        <Text style={styles.btnTextSubmit}>💾 ĐỒNG BỘ GIAO BAN DINH DƯỠNG</Text>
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
  
  totalHighlightBox: { backgroundColor: '#FFF', padding: 20, borderRadius: 12, borderWidth: 2, borderColor: '#FCE7F3', alignItems: 'center', marginBottom: 25, shadowColor: '#DB2777', shadowOpacity: 0.1, elevation: 3 },
  totalHighlightLabel: { fontSize: 14, fontWeight: 'bold', color: '#000000', letterSpacing: 1 },
  totalHighlightValue: { fontSize: 42, fontWeight: '900', color: '#DB2777', marginTop: 5 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statItem: { width: '31%', minWidth: 120, backgroundColor: '#FFF', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' },
  statHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  labelStat: { fontSize: 11, fontWeight: 'bold', color: '#000000' },
  btnDelStat: { color: '#EF4444', fontWeight: 'bold', fontSize: 18, paddingHorizontal: 5 },
  numInputDynamic: { borderBottomWidth: 2, borderColor: '#E2E8F0', padding: 5, fontSize: 20, fontWeight: 'bold', textAlign: 'center', color: '#1E293B' },
  
  addStatBox: { flexDirection: 'row', gap: 10, marginTop: 15, backgroundColor: '#FFF', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0' },
  
  divider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 25 },
  caTrucRow: { flexDirection: 'row', gap: 10 },
  caTrucCol: { flex: 1 },
  caSubTitle: { fontSize: 13, fontWeight: 'bold', color: '#B45309', marginBottom: 10 },
  inputGroupShift: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  miniLabelShift: { fontSize: 11, width: 100, color: '#000000' },
  textInputShift: { flex: 1, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', padding: 4, borderRadius: 4, fontSize: 13 },
  
  catalogManager: { marginBottom: 20 },
  addCatalogRow: { flexDirection: 'row', gap: 10, marginTop: 5 },
  catalogInput: { flex: 1, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', padding: 8, borderRadius: 4, fontSize: 13 },
  btnConfirmAdd: { backgroundColor: '#0369A1', paddingHorizontal: 15, borderRadius: 6, justifyContent: 'center' },
  
  machineCard: { backgroundColor: '#FFF', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1', marginBottom: 12 },
  machineHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  machineNumber: { fontWeight: '900', color: '#000000' },
  htmlSelect: { flex: 1, padding: 8, borderRadius: 4, border: '1px solid #CBD5E1', marginHorizontal: 10, fontFamily: 'System' },
  flagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  flagBtn: { borderWidth: 1, borderColor: '#CBD5E1', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15 },
  flagText: { fontSize: 11, fontWeight: 'bold', color: '#000000' },
  
  textAreaLong: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 12, fontSize: 14, textAlignVertical: 'top', fontFamily: 'System' },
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
