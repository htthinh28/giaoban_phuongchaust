import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { luuDuLieu } from '../../../gb_shared/TienIchLuuTru';
import { saveDashboardMetricForDate, DASHBOARD_METRIC_KEY } from '../../../gb_shared/DashboardMetricStore';
import { recordBenhTheoDoiSnapshot } from '../../../gb_shared/BenhTheoDoiStore.jsx';

// Mảng màu dự phòng cho thẻ Cờ tự tạo thêm
const COLORS_PALETTE = ['#059669', '#2563EB', '#D946EF', '#EAB308', '#EA580C', '#DC2626', '#0284C7', '#4F46E5', '#9333EA'];
const STORAGE_KEY_CAP_CUU_SAN = 'GB_KLS_CAP_CUU_SAN_REPORT';

export default function KhoaCapCuuSan() {
  // =========================================================================
  // 1. STATE: THÀNH PHẦN CA TRỰC
  // =========================================================================
  const [caTruc, setCaTruc] = useState({
    ngayBS: '', ngayDD: '',
    demBS: '', demDD: ''
  });

  // =========================================================================
  // 2. STATE: SỐ LIỆU TỔNG QUAN (Đặc thù Cấp cứu Sản)
  // =========================================================================
  const [soLieu, setSoLieu] = useState({
    CC_CAPCUU: 0,
    CC_NHAPVIEN: 0,
    CC_CHO_SANH_THUONG: 0,
    CC_CHO_SANH_MO: 0,
    CC_CHUYENVIEN: 0
  });

  const getNum = (val) => Number(val) || 0;
  const tongChoSanh = getNum(soLieu.CC_CHO_SANH_THUONG) + getNum(soLieu.CC_CHO_SANH_MO);

  // =========================================================================
  // 3. STATE & LOGIC: QUẢN LÝ DANH MỤC CỜ (ĐỘNG - CHỌN NHIỀU)
  // =========================================================================
  const [danhSachCo, setDanhSachCo] = useState([
    { id: 'SAN', label: 'Bệnh Sản', color: '#22C55E' },      // Xanh lá
    { id: 'PHU', label: 'Bệnh Phụ', color: '#DB2777' },      // Hồng cánh sen
    { id: 'TSG_NANG', label: 'TSG Nặng', color: '#DC2626' },
    { id: 'PHAUTHUAT', label: 'Chờ mổ CC', color: '#EA580C' },
    { id: 'SAU_SANH', label: 'Theo dõi sau sanh', color: '#0284C7' },
    { id: 'NHAU_TIEN_DAO', label: 'Nhau tiền đạo', color: '#9333EA' }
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
    setDsBenhNang(dsBenhNang.map(item => ({
      ...item,
      coCanhBao: item.coCanhBao.filter(id => id !== tagId)
    })));
  };

  // =========================================================================
  // 4. STATE: DANH SÁCH BỆNH NẶNG CẤP CỨU (SBAR)
  // =========================================================================
  const [dsBenhNang, setDsBenhNang] = useState([
    { 
      id: 1, stt: '1', hoTen: '', thongTinPhu: '', chanDoan: '', 
      coCanhBao: ['SAN'], 
      S_TinhHuong: '', B_NenTang: '', A_DanhGia: '', R_DeXuat: '' 
    }
  ]);

  const [thongBao, setThongBao] = useState({ vien: '', khoa: '' });
  const [yKien, setYKien] = useState('');

  const handleUpdateSoLieu = (key, value) => setSoLieu({ ...soLieu, [key]: value.replace(/[^0-9]/g, '') });

  const handleAddRow = () => {
    const newId = dsBenhNang.length > 0 ? Math.max(...dsBenhNang.map(d => d.id)) + 1 : 1;
    setDsBenhNang([...dsBenhNang, { 
      id: newId, stt: String(newId), hoTen: '', thongTinPhu: '', chanDoan: '', 
      coCanhBao: [], S_TinhHuong: '', B_NenTang: '', A_DanhGia: '', R_DeXuat: '' 
    }]);
  };

  const toggleTag = (patientId, tagId) => {
    setDsBenhNang(dsBenhNang.map(item => {
      if (item.id === patientId) {
        const currentFlags = item.coCanhBao || [];
        return {
          ...item,
          coCanhBao: currentFlags.includes(tagId) 
            ? currentFlags.filter(id => id !== tagId) 
            : [...currentFlags, tagId]
        };
      }
      return item;
    }));
  };

  const handleCellChange = (id, field, value) => {
    setDsBenhNang(dsBenhNang.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const handleSyncData = async () => {
    try {
      const payload = {
        khoa: 'CapCuuSan',
        capNhatLuc: new Date().toISOString(),
        tongChoSanh,
        caTruc,
        soLieu,
        danhSachCo,
        dsBenhNang,
        thongBao,
        yKien,
      };
      await Promise.resolve(luuDuLieu(STORAGE_KEY_CAP_CUU_SAN, payload));
      await saveDashboardMetricForDate(DASHBOARD_METRIC_KEY.CAP_CUU_SAN, tongChoSanh);
      await recordBenhTheoDoiSnapshot({
        sourceId: 'CAP_CUU_SAN',
        sourceLabel: 'Cấp cứu Sản (CCS-PS)',
        snapshotAt: payload.capNhatLuc,
        cases: dsBenhNang
          .filter((item) => String(item.hoTen || '').trim())
          .map((item) => ({
            benhNhan: item.hoTen,
            khoa: 'Cấp cứu Sản (CCS-PS)',
            chanDoan: item.chanDoan,
            coCanhBao: (item.coCanhBao || []).map((tagId) => danhSachCo.find((tag) => tag.id === tagId)?.label).filter(Boolean),
            sbar: {
              s: item.S_TinhHuong,
              b: item.B_NenTang,
              a: item.A_DanhGia,
              r: item.R_DeXuat,
            },
          })),
      });
      Alert.alert('\u0110\u1ed3ng b\u1ed9 th\u00e0nh c\u00f4ng', 'To\u00e0n b\u1ed9 d\u1eef li\u1ec7u ca tr\u1ef1c, s\u1ed1 li\u1ec7u v\u00e0 n\u1ed9i dung giao ban C\u1ea5p c\u1ee9u S\u1ea3n \u0111\u00e3 \u0111\u01b0\u1ee3c c\u1eadp nh\u1eadt.');
    } catch (_error) {
      Alert.alert('\u004c\u1ed7i', 'Kh\u00f4ng th\u1ec3 l\u01b0u s\u1ed1 li\u1ec7u dashboard cho C\u1ea5p c\u1ee9u s\u1ea3n.');
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.formHeader}>
        <Text style={styles.formTitle}>BÁO CÁO: CẤP CỨU SẢN (CCS-PS)</Text>
      </View>

      {/* ================= PHẦN I: THÀNH PHẦN CA TRỰC ================= */}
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

      {/* ================= PHẦN II: THỐNG KÊ SỐ LIỆU CẤP CỨU ================= */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>II. THỐNG KÊ LƯU LƯỢNG CẤP CỨU & PHÒNG CHỜ</Text>
        <View style={styles.statsRow}>
          <View style={styles.statsCol}>
            <Text style={styles.statsGroupTitle}>HOẠT ĐỘNG CẤP CỨU</Text>
            {[
              { id: 'CC_CAPCUU', l: 'Số ca Cấp cứu', c: '#DC2626' },
              { id: 'CC_NHAPVIEN', l: 'Nhập viện (Sản + Phụ)', c: '#2563EB' },
              { id: 'CC_CHUYENVIEN', l: 'Chuyển viện tuyến trên' }
            ].map(i => (
              <View key={i.id} style={styles.statInputRow}>
                <Text style={styles.label}>{i.l}</Text>
                <TextInput 
                  style={[styles.numInput, i.c ? { borderColor: i.c, color: i.c } : null]} 
                  keyboardType="numeric" 
                  value={String(soLieu[i.id])} 
                  onChangeText={(v) => handleUpdateSoLieu(i.id, v)} 
                />
              </View>
            ))}
          </View>

          <View style={styles.statsCol}>
            <Text style={[styles.statsGroupTitle, { color: '#22C55E' }]}>PHÒNG CHỜ SANH (TỔNG: {tongChoSanh})</Text>
            {[
              { id: 'CC_CHO_SANH_THUONG', l: 'Số ca chờ sanh thường' },
              { id: 'CC_CHO_SANH_MO', l: 'Số ca chờ sanh mổ' }
            ].map(i => (
              <View key={i.id} style={styles.statInputRow}>
                <Text style={styles.label}>{i.l}</Text>
                <TextInput 
                  style={[styles.numInput, { borderColor: '#22C55E' }]} 
                  keyboardType="numeric" 
                  value={String(soLieu[i.id])} 
                  onChangeText={(v) => handleUpdateSoLieu(i.id, v)} 
                />
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* ================= PHẦN III: BÀN GIAO SBAR ================= */}
      <View style={styles.sectionCard}>
        <View style={styles.headerBetween}>
          <Text style={[styles.sectionTitle, { color: '#DC2626' }]}>III. BÀN GIAO SẢN PHỤ NẶNG / CHỜ MỔ (SBAR)</Text>
          <Text style={styles.countText}>Hiện diện: {dsBenhNang.length} ca</Text>
        </View>

        {dsBenhNang.map((item, index) => (
          <View key={item.id} style={styles.sbarCard}>
            <View style={styles.sbarHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text style={styles.sbarNumber}>#{index + 1}</Text>
                <TextInput style={[styles.sbarInputTitle, { width: 250 }]} placeholder="HỌ TÊN SẢN PHỤ" value={item.hoTen} onChangeText={(v) => handleCellChange(item.id, 'hoTen', v)} />
                <TextInput style={[styles.sbarInputTitle, { width: 150 }]} placeholder="Tuổi / Para / Tuần thai" value={item.thongTinPhu} onChangeText={(v) => handleCellChange(item.id, 'thongTinPhu', v)} />
              </View>
              <TouchableOpacity onPress={() => setDsBenhNang(dsBenhNang.filter(p => p.id !== item.id))}><Text style={{ color: '#EF4444', fontWeight: 'bold' }}>Xóa</Text></TouchableOpacity>
            </View>

            <View style={styles.sbarBody}>
              <View style={{ flex: 1, paddingRight: 15, borderRightWidth: 1, borderColor: '#E2E8F0' }}>
                <Text style={styles.sbarLabel}>CỜ CẢNH BÁO (CHỌN NHIỀU)</Text>
                <View style={styles.tagWrapper}>
                  {danhSachCo.map(co => {
                    const active = item.coCanhBao.includes(co.id);
                    return (
                      <View key={co.id} style={{ position: 'relative' }}>
                        <TouchableOpacity 
                          style={[styles.tagCo, active ? { backgroundColor: co.color, borderColor: co.color } : null]}
                          onPress={() => toggleTag(item.id, co.id)}
                        >
                          <Text style={[styles.tagText, active ? { color: '#FFF' } : null]}>{co.label}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.btnSmallDel} onPress={() => handleRemoveTag(co.id)}><Text style={styles.xText}>x</Text></TouchableOpacity>
                      </View>
                    );
                  })}
                </View>

                <View style={styles.addTagContainer}>
                  <TextInput style={styles.tagInput} placeholder="Tên cờ..." value={newTagLabel} onChangeText={setNewTagLabel} />
                  <TouchableOpacity style={styles.tagAddBtn} onPress={handleAddTag}><Text style={styles.tagAddBtnText}>Thêm</Text></TouchableOpacity>
                </View>

                <Text style={[styles.sbarLabel, { marginTop: 15 }]}>CHẨN ĐOÁN CẤP CỨU</Text>
                <TextInput style={styles.sbarTextArea} multiline placeholder="Ghi rõ tình trạng, lý do vào cấp cứu..." value={item.chanDoan} onChangeText={(v) => handleCellChange(item.id, 'chanDoan', v)} />
              </View>

              <View style={{ flex: 2, paddingLeft: 15 }}>
                {['S', 'B', 'A', 'R'].map(type => (
                  <View key={type} style={styles.sbarRow}>
                    <Text style={styles.sbarLetter}>{type}</Text>
                    <TextInput 
                      style={[styles.sbarTextInput, type === 'R' && { borderColor: '#EF4444', borderBottomWidth: 2 }]} 
                      placeholder={type === 'S' ? "Tình huống..." : type === 'B' ? "Nền tảng..." : type === 'A' ? "Đánh giá..." : "Đề xuất y lệnh..."}
                      value={item[`${type}_TinhHuong`] || item[`${type}_NenTang`] || item[`${type}_DanhGia`] || item[`${type}_DeXuat`]} 
                      onChangeText={(v) => handleCellChange(item.id, type === 'S' ? 'S_TinhHuong' : type === 'B' ? 'B_NenTang' : type === 'A' ? 'A_DanhGia' : 'R_DeXuat', v)}
                    />
                  </View>
                ))}
              </View>
            </View>
          </View>
        ))}
        
        <TouchableOpacity style={styles.btnAddRow} onPress={handleAddRow}><Text style={styles.btnTextBlue}>+ Thêm sản phụ cần theo dõi cấp cứu</Text></TouchableOpacity>
      </View>

      {/* ================= PHẦN IV: THÔNG BÁO ================= */}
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
          placeholder="Lưu ý nội bộ khoa..." 
        />
      </View>

      {/* ================= PHẦN V: Ý KIẾN THẢO LUẬN ================= */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>V. Ý KIẾN THẢO LUẬN / GÓP Ý / DẶN DÒ</Text>
        <TextInput 
          style={[styles.textAreaLong, {minHeight: 100}]} 
          multiline 
          value={yKien} 
          onChangeText={setYKien} 
          placeholder="Nhập nội dung thảo luận buổi giao ban..." 
        />
      </View>

      <TouchableOpacity style={styles.btnSubmit} onPress={handleSyncData}>
        <Text style={styles.btnTextSubmit}>💾 ĐỒNG BỘ BÁO CÁO CẤP CỨU SẢN</Text>
      </TouchableOpacity>
      <View style={{ height: 50 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', padding: 20, margin: 20, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  formHeader: { borderBottomWidth: 2, borderBottomColor: '#E3007B', paddingBottom: 15, marginBottom: 20 },
  formTitle: { fontFamily: 'System', fontSize: 22, fontWeight: 'bold', color: '#1E293B' },
  sectionCard: { backgroundColor: '#F8FAFC', padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 20 },
  sectionTitle: { fontFamily: 'System', fontSize: 16, fontWeight: 'bold', color: '#0369A1', marginBottom: 15, textTransform: 'uppercase' },
  
  // Thành phần ca trực
  caTrucRow: { flexDirection: 'row', gap: 10 },
  caTrucCol: { flex: 1 },
  caSubTitle: { fontSize: 13, fontWeight: 'bold', color: '#B45309', marginBottom: 10 },
  inputGroupShift: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  miniLabelShift: { fontSize: 12, width: 80, color: '#000000' },
  textInputShift: { flex: 1, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', padding: 5, borderRadius: 4, fontSize: 13 },

  statsRow: { flexDirection: 'row', gap: 30 },
  statsCol: { flex: 1 },
  statsGroupTitle: { fontFamily: 'System', fontSize: 14, fontWeight: 'bold', color: '#000000', marginBottom: 10, borderBottomWidth: 1, paddingBottom: 5, borderColor: '#E2E8F0' },
  statInputRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  label: { fontFamily: 'System', fontSize: 13, color: '#000000', fontWeight: '500' },
  numInput: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 4, width: 70, textAlign: 'right', padding: 6, fontWeight: 'bold', fontSize: 16 },
  
  sbarCard: { backgroundColor: '#FFF', borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1', marginBottom: 15, elevation: 1 },
  sbarHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 10, backgroundColor: '#F1F5F9', borderBottomWidth: 1, borderColor: '#CBD5E1', alignItems: 'center' },
  sbarNumber: { fontWeight: '900', color: '#000000', fontSize: 16 },
  sbarInputTitle: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', padding: 6, borderRadius: 4, fontSize: 14, fontWeight: 'bold' },
  sbarBody: { flexDirection: 'row', padding: 12 },
  sbarLabel: { fontSize: 11, fontWeight: 'bold', color: '#000000', marginBottom: 8 },
  tagWrapper: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  tagCo: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 15, paddingHorizontal: 10, paddingVertical: 5 },
  tagText: { fontSize: 11, fontWeight: 'bold', color: '#000000' },
  btnSmallDel: { position: 'absolute', top: -5, right: -5, backgroundColor: '#64748B', width: 14, height: 14, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  xText: { color: '#FFF', fontSize: 8, fontWeight: 'bold' },
  addTagContainer: { flexDirection: 'row', marginTop: 10, gap: 5 },
  tagInput: { flex: 1, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 4, padding: 5, fontSize: 11, backgroundColor: '#FFF' },
  tagAddBtn: { backgroundColor: '#0284C7', paddingHorizontal: 10, borderRadius: 4, justifyContent: 'center' },
  tagAddBtnText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
  sbarTextArea: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 4, padding: 10, minHeight: 80, fontSize: 13, textAlignVertical: 'top' },
  sbarRow: { flexDirection: 'row', marginBottom: 10, alignItems: 'flex-start' },
  sbarLetter: { fontSize: 24, fontWeight: '900', color: '#0369A1', width: 30, textAlign: 'center' },
  sbarTextInput: { flex: 1, borderBottomWidth: 1, borderColor: '#E2E8F0', padding: 8, fontSize: 14, fontFamily: 'System' },
  
  // Thông báo & Ý kiến
  miniLabelBold: { fontSize: 13, fontWeight: 'bold', color: '#000000', marginBottom: 5 },
  textAreaLong: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 10, fontSize: 14, textAlignVertical: 'top', minHeight: 60 },

  btnAddRow: { alignSelf: 'center', padding: 12, backgroundColor: '#F1F5F9', borderRadius: 6, borderWidth: 1, borderColor: '#CBD5E1' },
  btnTextBlue: { color: '#0284C7', fontWeight: 'bold', fontSize: 14 },
  btnSubmit: { backgroundColor: '#E3007B', padding: 18, borderRadius: 8, alignItems: 'center', shadowColor: '#000', elevation: 2 },
  btnTextSubmit: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  headerBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  countText: { fontSize: 13, color: '#000000', fontStyle: 'italic' }
});
