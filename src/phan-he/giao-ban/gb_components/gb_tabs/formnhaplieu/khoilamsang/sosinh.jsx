import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { luuDuLieu } from '../../../gb_shared/TienIchLuuTru';
import { saveDashboardMetricForDate, DASHBOARD_METRIC_KEY } from '../../../gb_shared/DashboardMetricStore';
import { MAU_SAC } from '../../../../../../cau-hinh/hang-so-he-thong';
import { recordBenhTheoDoiSnapshot } from '../../../gb_shared/BenhTheoDoiStore.jsx';

// Mảng màu dự phòng cho thẻ Cờ tự tạo
const COLORS_PALETTE = ['#059669', '#2563EB', '#D946EF', '#EAB308', '#EA580C', '#DC2626', '#0284C7', '#4F46E5', '#9333EA'];
const STORAGE_KEY_SO_SINH = 'GB_KLS_SO_SINH_REPORT';

export default function KhoaSosinh() {
  // =========================================================================
  // 1. STATE: THÀNH PHẦN CA TRỰC (MỚI BỔ SUNG)
  // =========================================================================
  const [caTruc, setCaTruc] = useState({
    ngayBS: '', ngayDD: '',
    demBS: '', demDD: ''
  });

  // =========================================================================
  // 2. STATE: SỐ LIỆU TỔNG QUAN (GIỮ NGUYÊN ĐẶC THÙ SƠ SINH)
  // =========================================================================
  const [soLieu, setSoLieu] = useState({
    SS_CU: 0, SS_VAO: 0, SS_KDEN: 0, SS_CTRAI: 0, SS_CV: 0, SS_RA: 0,
    SS_HAUSAN: 0, SS_NANG: 0
  });

  const getNum = (val) => Number(val) || 0;
  
  // Tính toán Sơ sinh bệnh lý (NICU)
  const tongBenhLy = getNum(soLieu.SS_CU) + getNum(soLieu.SS_VAO) + getNum(soLieu.SS_KDEN) 
                   - getNum(soLieu.SS_CTRAI) - getNum(soLieu.SS_CV) - getNum(soLieu.SS_RA);
  
  // Tổng toàn bộ Sơ sinh trong viện (Bệnh lý + Khỏe Hậu sản)
  const tongSoSinh = tongBenhLy + getNum(soLieu.SS_HAUSAN);

  // =========================================================================
  // 3. STATE & LOGIC: QUẢN LÝ DANH MỤC CỜ (GIỮ NGUYÊN)
  // =========================================================================
  const [danhSachCo, setDanhSachCo] = useState([
    { id: 'SHH', label: 'Suy hô hấp / Thở máy', color: '#DC2626' }, 
    { id: 'NTSS', label: 'Nhiễm trùng sơ sinh', color: '#EA580C' },        
    { id: 'SINHNON', label: 'Sinh non / Nhẹ cân', color: '#8B5CF6' },
    { id: 'VANGDA', label: 'Vàng da cần chiếu đèn', color: '#EAB308' },          
    { id: 'DITAT', label: 'Dị tật bẩm sinh', color: '#4F46E5' }               
  ]);
  const [newTagLabel, setNewTagLabel] = useState('');

  const handleAddTag = () => {
    if (!newTagLabel.trim()) return;
    const isExist = danhSachCo.some(c => c.label.toLowerCase() === newTagLabel.trim().toLowerCase());
    if (isExist) return Alert.alert("Lỗi", "Tên cờ này đã tồn tại!");

    const newTag = {
      id: `TAG_${new Date().getTime()}`,
      label: newTagLabel.trim(),
      color: COLORS_PALETTE[danhSachCo.length % COLORS_PALETTE.length]
    };
    setDanhSachCo([...danhSachCo, newTag]);
    setNewTagLabel('');
  };

  const handleRemoveTag = (tagId) => {
    setDanhSachCo(danhSachCo.filter(c => c.id !== tagId));
    setDsBenhNang(dsBenhNang.map(item => item.coCanhBao === tagId ? { ...item, coCanhBao: '' } : item));
  };

  // =========================================================================
  // 4. STATE: DANH SÁCH BỆNH NẶNG & THÔNG BÁO (BỔ SUNG)
  // =========================================================================
  const [dsBenhNang, setDsBenhNang] = useState([
    { 
      id: 1, stt: '1', hoTen: '', namSinhGioiTinh: '', chanDoan: '', 
      coCanhBao: '', 
      S_TinhHuong: '', B_NenTang: '', A_DanhGia: '', R_DeXuat: '' 
    }
  ]);

  const [thongBao, setThongBao] = useState({ vien: '', khoa: '' });
  const [yKien, setYKien] = useState('');

  const handleUpdateSoLieu = (key, value) => setSoLieu({ ...soLieu, [key]: value.replace(/[^0-9]/g, '') });

  const handleAddRow = () => {
    const newId = dsBenhNang.length > 0 ? Math.max(...dsBenhNang.map(d => d.id)) + 1 : 1;
    setDsBenhNang([...dsBenhNang, { 
      id: newId, stt: String(newId), hoTen: '', namSinhGioiTinh: '', chanDoan: '', 
      coCanhBao: '', S_TinhHuong: '', B_NenTang: '', A_DanhGia: '', R_DeXuat: '' 
    }]);
  };

  const handleRemoveRow = (id) => setDsBenhNang(dsBenhNang.filter(item => item.id !== id));

  const handleCellChange = (id, field, value) => {
    setDsBenhNang(dsBenhNang.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const handleSyncData = async () => {
    try {
      const payload = {
        khoa: 'SoSinh',
        capNhatLuc: new Date().toISOString(),
        tongSoSinh,
        caTruc,
        soLieu,
        danhSachCo,
        dsBenhNang,
        thongBao,
        yKien,
      };
      await Promise.resolve(luuDuLieu(STORAGE_KEY_SO_SINH, payload));
      await saveDashboardMetricForDate(DASHBOARD_METRIC_KEY.SO_SINH, tongSoSinh);
      await recordBenhTheoDoiSnapshot({
        sourceId: 'SO_SINH',
        sourceLabel: 'Khoa Sơ sinh',
        snapshotAt: payload.capNhatLuc,
        cases: dsBenhNang
          .filter((item) => String(item.hoTen || '').trim())
          .map((item) => ({
            benhNhan: item.hoTen,
            khoa: 'Khoa Sơ sinh',
            chanDoan: item.chanDoan,
            coCanhBao: [danhSachCo.find((tag) => tag.id === item.coCanhBao)?.label].filter(Boolean),
            sbar: {
              s: item.S_TinhHuong,
              b: item.B_NenTang,
              a: item.A_DanhGia,
              r: item.R_DeXuat,
            },
          })),
      });
      Alert.alert('\u0110\u1ed3ng b\u1ed9 th\u00e0nh c\u00f4ng', 'To\u00e0n b\u1ed9 d\u1eef li\u1ec7u ca tr\u1ef1c, s\u1ed1 li\u1ec7u v\u00e0 n\u1ed9i dung b\u00e0n giao Khoa S\u01a1 sinh \u0111\u00e3 \u0111\u01b0\u1ee3c c\u1eadp nh\u1eadt.');
    } catch (_error) {
      Alert.alert('\u004c\u1ed7i', 'Kh\u00f4ng th\u1ec3 l\u01b0u s\u1ed1 li\u1ec7u dashboard cho S\u01a1 sinh.');
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.formHeader}>
        <Text style={styles.formTitle}>BÁO CÁO: KHOA SƠ SINH (NICU & HẬU SẢN)</Text>
      </View>

      {/* ================= PHẦN I: THÀNH PHẦN CA TRỰC (MỚI) ================= */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>I. THÀNH PHẦN CA TRỰC</Text>
        <View style={styles.caTrucRow}>
          <View style={styles.caTrucCol}>
            <Text style={styles.caSubTitle}>☀️ TRỰC NGÀY</Text>
            <View style={styles.inputGroupShift}>
              <Text style={styles.miniLabelShift}>Bác sĩ:</Text>
              <TextInput style={styles.textInputShift} value={caTruc.ngayBS} onChangeText={(t) => setCaTruc({...caTruc, ngayBS: t})} placeholder="Tên BS..." />
            </View>
            <View style={styles.inputGroupShift}>
              <Text style={styles.miniLabelShift}>Điều dưỡng:</Text>
              <TextInput style={styles.textInputShift} value={caTruc.ngayDD} onChangeText={(t) => setCaTruc({...caTruc, ngayDD: t})} placeholder="Tên ĐD..." />
            </View>
          </View>
          <View style={[styles.caTrucCol, {borderLeftWidth: 1, borderLeftColor: '#E2E8F0', paddingLeft: 15}]}>
            <Text style={styles.caSubTitle}>🌙 TRỰC ĐÊM</Text>
            <View style={styles.inputGroupShift}>
              <Text style={styles.miniLabelShift}>Bác sĩ:</Text>
              <TextInput style={styles.textInputShift} value={caTruc.demBS} onChangeText={(t) => setCaTruc({...caTruc, demBS: t})} placeholder="Tên BS..." />
            </View>
            <View style={styles.inputGroupShift}>
              <Text style={styles.miniLabelShift}>Điều dưỡng:</Text>
              <TextInput style={styles.textInputShift} value={caTruc.demDD} onChangeText={(t) => setCaTruc({...caTruc, demDD: t})} placeholder="Tên ĐD..." />
            </View>
          </View>
        </View>
      </View>

      {/* ================= PHẦN II: THỐNG KÊ LƯỢT BỆNH (GIỮ NGUYÊN) ================= */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>II. THỐNG KÊ LƯỢT BỆNH SƠ SINH</Text>
        <View style={styles.statsRow}>
          <View style={styles.statsCol}>
            <Text style={styles.statsGroupTitle}>SƠ SINH BỆNH LÝ (HIỆN CÓ: <Text style={{color: '#E3007B'}}>{tongBenhLy}</Text>)</Text>
            {[
              { id: 'SS_CU', label: 'Bệnh cũ' }, 
              { id: 'SS_VAO', label: 'Vào viện (Nhập mới)' },
              { id: 'SS_KDEN', label: 'Chuyển đến (Khoa khác)' }, 
              { id: 'SS_CTRAI', label: 'Chuyển trại (Khoa đi)' },
              { id: 'SS_CV', label: 'Chuyển viện' }, 
              { id: 'SS_RA', label: 'Ra viện' }
            ].map(item => (
              <View key={item.id} style={styles.statInputRow}>
                <Text style={styles.label}>{item.label}</Text>
                <TextInput style={styles.numInput} keyboardType="numeric" value={String(soLieu[item.id])} onChangeText={(v) => handleUpdateSoLieu(item.id, v)} />
              </View>
            ))}
          </View>

          <View style={styles.statsCol}>
            <Text style={styles.statsGroupTitle}>KHỎE & ĐẶC THÙ</Text>
            {[
              { id: 'SS_HAUSAN', label: 'Sơ sinh hậu sản (Bé khỏe)' }, 
              { id: 'SS_NANG', label: 'Tiên lượng nặng / Thở máy' }
            ].map(item => (
              <View key={item.id} style={styles.statInputRow}>
                <Text style={styles.label}>{item.label}</Text>
                <TextInput style={styles.numInput} keyboardType="numeric" value={String(soLieu[item.id])} onChangeText={(v) => handleUpdateSoLieu(item.id, v)} />
              </View>
            ))}
            <View style={styles.totalBadge}>
              <Text style={styles.totalBadgeLabel}>TỔNG SỐ BÉ TRONG VIỆN</Text>
              <Text style={styles.totalBadgeValue}>{tongSoSinh}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* ================= PHẦN III: BÀN GIAO SBAR (GIỮ NGUYÊN) ================= */}
      <View style={styles.sectionCard}>
        <View style={styles.headerBetween}>
          <Text style={[styles.sectionTitle, { color: '#DC2626' }]}>III. BÀN GIAO CA SƠ SINH NẶNG (SBAR)</Text>
          <Text style={styles.countText}>Hiện diện: {dsBenhNang.length} ca</Text>
        </View>

        {dsBenhNang.map((item, index) => (
          <View key={item.id} style={styles.sbarCard}>
            <View style={styles.sbarHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text style={styles.sbarNumber}>#{index + 1}</Text>
                <TextInput style={[styles.sbarInputTitle, { width: 250 }]} placeholder="TÊN BÉ / CON BÀ" value={item.hoTen} onChangeText={(v) => handleCellChange(item.id, 'hoTen', v)} />
                <TextInput style={[styles.sbarInputTitle, { width: 150 }]} placeholder="Giới / Tuổi thai / Cân nặng" value={item.namSinhGioiTinh} onChangeText={(v) => handleCellChange(item.id, 'namSinhGioiTinh', v)} />
              </View>
              <TouchableOpacity onPress={() => handleRemoveRow(item.id)}><Text style={{ color: '#EF4444', fontWeight: 'bold' }}>Xóa ca</Text></TouchableOpacity>
            </View>

            <View style={styles.sbarBody}>
              <View style={{ flex: 1, paddingRight: 15, borderRightWidth: 1, borderColor: '#E2E8F0' }}>
                <Text style={styles.sbarLabel}>CỜ CẢNH BÁO</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 15 }}>
                  {danhSachCo.map(co => (
                    <View key={co.id} style={{ position: 'relative' }}>
                      <TouchableOpacity 
                        style={[styles.tagCo, item.coCanhBao === co.id ? { backgroundColor: co.color, borderColor: co.color } : null]}
                        onPress={() => handleCellChange(item.id, 'coCanhBao', item.coCanhBao === co.id ? '' : co.id)}
                      >
                        <Text style={[styles.tagText, item.coCanhBao === co.id ? { color: '#FFF' } : null]}>{co.label}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.btnRemoveTag} onPress={() => handleRemoveTag(co.id)}><Text style={{ fontSize: 8, color: '#FFF', fontWeight: 'bold' }}>X</Text></TouchableOpacity>
                    </View>
                  ))}
                </View>
                <View style={styles.addTagBox}>
                  <TextInput style={styles.addTagInput} placeholder="Tên cờ mới..." value={newTagLabel} onChangeText={setNewTagLabel} />
                  <TouchableOpacity style={styles.btnAddTag} onPress={handleAddTag}><Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 12 }}>Thêm</Text></TouchableOpacity>
                </View>
                <Text style={[styles.sbarLabel, { marginTop: 15 }]}>CHẨN ĐOÁN / BỆNH LÝ</Text>
                <TextInput style={styles.sbarTextArea} multiline placeholder="..." value={item.chanDoan} onChangeText={(v) => handleCellChange(item.id, 'chanDoan', v)} />
              </View>

              <View style={{ flex: 2, paddingLeft: 15 }}>
                {['S', 'B', 'A', 'R'].map(type => (
                  <View key={type} style={styles.sbarInputRow}>
                    <Text style={styles.sbarLetter}>{type}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.sbarSubLabel}>{type === 'S' ? 'Tình huống:' : type === 'B' ? 'Nền tảng:' : type === 'A' ? 'Đánh giá:' : 'Đề xuất:'}</Text>
                      <TextInput 
                        style={[styles.sbarTextInput, type === 'R' && { borderColor: '#EF4444' }]} 
                        placeholder="..." 
                        value={item[`${type}_${type === 'S' ? 'TinhHuong' : type === 'B' ? 'NenTang' : type === 'A' ? 'DanhGia' : 'DeXuat'}`]} 
                        onChangeText={(v) => handleCellChange(item.id, `${type}_${type === 'S' ? 'TinhHuong' : type === 'B' ? 'NenTang' : type === 'A' ? 'DanhGia' : 'DeXuat'}`, v)} 
                      />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>
        ))}
        <TouchableOpacity style={styles.btnAddRow} onPress={handleAddRow}><Text style={styles.btnTextBlue}>+ Thêm ca sơ sinh cần bàn giao</Text></TouchableOpacity>
      </View>

      {/* ================= PHẦN IV: THÔNG BÁO (MỚI) ================= */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>IV. THÔNG BÁO</Text>
        <Text style={styles.miniLabelBold}>Thông báo Viện/Tập đoàn:</Text>
        <TextInput 
          style={styles.textAreaLong} 
          multiline 
          value={thongBao.vien} 
          onChangeText={(t) => setThongBao({...thongBao, vien: t})} 
          placeholder="Chỉ đạo từ Ban Giám đốc..." 
        />
        <Text style={[styles.miniLabelBold, {marginTop: 15}]}>Thông báo Khoa:</Text>
        <TextInput 
          style={styles.textAreaLong} 
          multiline 
          value={thongBao.khoa} 
          onChangeText={(t) => setThongBao({...thongBao, khoa: t})} 
          placeholder="Lưu ý nội bộ khoa Sơ sinh..." 
        />
      </View>

      {/* ================= PHẦN V: Ý KIẾN THẢO LUẬN (MỚI) ================= */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>V. Ý KIẾN THẢO LUẬN / GÓP Ý / DẶN DÒ</Text>
        <TextInput 
          style={[styles.textAreaLong, {minHeight: 100}]} 
          multiline 
          value={yKien} 
          onChangeText={setYKien} 
          placeholder="Nhập nội dung thảo luận buổi giao ban hoặc dặn dò tua trực sau..." 
        />
      </View>

      <TouchableOpacity style={styles.btnSubmit} onPress={handleSyncData}>
        <Text style={styles.btnTextSubmit}>💾 XÁC NHẬN BÁO CÁO KHOA SƠ SINH</Text>
      </TouchableOpacity>
      <View style={{ height: 50 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', padding: 20, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', elevation: 2, margin: 20 },
  formHeader: { borderBottomWidth: 2, borderBottomColor: MAU_SAC?.chinh || '#E3007B', paddingBottom: 15, marginBottom: 20 },
  formTitle: { fontFamily: 'System', fontSize: 20, fontWeight: 'bold', color: '#1E293B' },
  sectionCard: { backgroundColor: '#F8FAFC', padding: 18, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 20 },
  sectionTitle: { fontFamily: 'System', fontSize: 16, fontWeight: 'bold', color: '#0369A1', marginBottom: 15, textTransform: 'uppercase' },
  headerBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  
  // Thành phần ca trực layout
  caTrucRow: { flexDirection: 'row', gap: 10 },
  caTrucCol: { flex: 1 },
  caSubTitle: { fontSize: 13, fontWeight: 'bold', color: '#B45309', marginBottom: 10 },
  inputGroupShift: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  miniLabelShift: { fontSize: 12, width: 80, color: '#000000' },
  textInputShift: { flex: 1, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', padding: 5, borderRadius: 4, fontSize: 13 },

  // Số liệu
  statsRow: { flexDirection: 'row', gap: 40 },
  statsCol: { flex: 1 },
  statsGroupTitle: { fontFamily: 'System', fontSize: 14, fontWeight: 'bold', color: '#1E293B', marginBottom: 12, borderBottomWidth: 1, paddingBottom: 5, borderColor: '#CBD5E1' },
  statInputRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  label: { fontFamily: 'System', fontSize: 14, color: '#000000' },
  numInput: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 4, width: 70, textAlign: 'right', padding: 6, fontWeight: 'bold', fontSize: 16 },
  totalBadge: { marginTop: 25, padding: 12, backgroundColor: '#FDF2F8', borderRadius: 8, borderWidth: 1, borderColor: '#FCE7F3', alignItems: 'center' },
  totalBadgeLabel: { fontSize: 12, color: '#000000', fontWeight: 'bold' },
  totalBadgeValue: { fontSize: 26, color: '#E3007B', fontWeight: '900', marginTop: 4 },

  // SBAR Card
  sbarCard: { backgroundColor: '#FFF', borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1', marginBottom: 20, overflow: 'hidden' },
  sbarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F1F5F9', padding: 12, borderBottomWidth: 1, borderBottomColor: '#CBD5E1' },
  sbarNumber: { fontWeight: '900', color: '#000000', width: 35 },
  sbarInputTitle: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 4, fontFamily: 'System', fontWeight: 'bold' },
  sbarBody: { flexDirection: 'row', padding: 15 },
  sbarLabel: { fontSize: 12, fontWeight: 'bold', color: '#000000', marginBottom: 8, textTransform: 'uppercase' },
  sbarTextArea: { flex: 1, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 4, padding: 10, textAlignVertical: 'top', fontFamily: 'System', minHeight: 80 },
  tagCo: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 15, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: '#F8FAFC' },
  tagText: { fontSize: 11, fontWeight: 'bold', color: '#000000' },
  btnRemoveTag: { position: 'absolute', top: -5, right: -5, backgroundColor: '#475569', width: 14, height: 14, borderRadius: 7, justifyContent: 'center', alignItems: 'center' },
  addTagBox: { flexDirection: 'row', gap: 5, marginTop: 5 },
  addTagInput: { flex: 1, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 4, paddingHorizontal: 8, paddingVertical: 4, fontSize: 12, backgroundColor: '#FFF' },
  btnAddTag: { backgroundColor: '#0284C7', paddingHorizontal: 10, justifyContent: 'center', borderRadius: 4 },
  sbarInputRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-start' },
  sbarLetter: { fontFamily: 'System', fontSize: 24, fontWeight: '900', color: '#0369A1', width: 35, marginTop: 15 },
  sbarSubLabel: { fontSize: 12, color: '#000000', marginBottom: 4, fontStyle: 'italic' },
  sbarTextInput: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 4, paddingHorizontal: 12, paddingVertical: 8, fontFamily: 'System', fontSize: 14 },
  
  // Thông báo & Ý kiến
  miniLabelBold: { fontSize: 13, fontWeight: 'bold', color: '#000000', marginBottom: 5 },
  textAreaLong: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 10, fontSize: 14, textAlignVertical: 'top', minHeight: 60 },

  btnAddRow: { alignSelf: 'center', marginTop: 10, paddingHorizontal: 20, paddingVertical: 12, backgroundColor: '#FEE2E2', borderRadius: 6, borderWidth: 1, borderColor: '#FCA5A5' },
  btnTextBlue: { color: '#DC2626', fontWeight: 'bold', fontSize: 14 },
  btnSubmit: { backgroundColor: MAU_SAC?.chinh || '#E3007B', paddingVertical: 18, borderRadius: 8, alignItems: 'center', shadowColor: '#000', elevation: 2 },
  btnTextSubmit: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  countText: { fontSize: 13, color: '#000000', fontStyle: 'italic' }
});
