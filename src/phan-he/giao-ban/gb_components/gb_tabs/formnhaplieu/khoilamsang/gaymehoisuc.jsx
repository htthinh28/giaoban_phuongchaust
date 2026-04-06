import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { luuDuLieu } from '../../../gb_shared/TienIchLuuTru';
import { saveDashboardMetricForDate, DASHBOARD_METRIC_KEY } from '../../../gb_shared/DashboardMetricStore';
import { recordBenhTheoDoiSnapshot } from '../../../gb_shared/BenhTheoDoiStore.jsx';

// Mảng màu dự phòng cho thẻ Cờ tự tạo thêm
const COLORS_PALETTE = ['#059669', '#2563EB', '#D946EF', '#EAB308', '#EA580C', '#DC2626', '#0284C7', '#4F46E5', '#9333EA'];
const STORAGE_KEY_GMHS = 'GB_KLS_GAY_ME_HOI_SUC_REPORT';

export default function KhoaGayMeHoiSuc() {
  // =========================================================================
  // 1. STATE: THÀNH PHẦN CA TRỰC (MỚI)
  // =========================================================================
  const [caTruc, setCaTruc] = useState({
    ngayBS: '', ngayDD: '',
    demBS: '', demDD: ''
  });

  // =========================================================================
  // 2. STATE: THỐNG KÊ PHẪU THUẬT & THỦ THUẬT (Giữ nguyên)
  // =========================================================================
  const [soLieu, setSoLieu] = useState({
    PT_DK: 0, MLT: 0, PT_PK: 0, // Phẫu thuật
    TT_DK: 0, TT_SK: 0, TT_PK: 0, // Thủ thuật
    GMHS_NANG: 0
  });

  const getNum = (val) => Number(val) || 0;
  const tongPT = getNum(soLieu.PT_DK) + getNum(soLieu.MLT) + getNum(soLieu.PT_PK);
  const tongTT = getNum(soLieu.TT_DK) + getNum(soLieu.TT_SK) + getNum(soLieu.TT_PK);

  // =========================================================================
  // 3. STATE & LOGIC: QUẢN LÝ DANH MỤC CỜ (ĐỘNG - CHỌN NHIỀU)
  // =========================================================================
  const [danhSachCo, setDanhSachCo] = useState([
    { id: 'SANTHAI', label: 'Bệnh Sản thai', color: '#22C55E' },   // Xanh lá
    { id: 'PHUKHOA', label: 'Bệnh Phụ khoa', color: '#DB2777' },   // Hồng cánh sen
    { id: 'NGOAI', label: 'Bệnh Ngoài/Đa khoa', color: '#EA580C' },// Cam
    { id: 'HAUPHAU', label: 'Hậu phẫu nặng', color: '#DC2626' },
    { id: 'CAPCUU', label: 'Mổ cấp cứu', color: '#2563EB' }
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
  // 4. STATE: DANH SÁCH CA BÀN GIAO & THÔNG BÁO (BỔ SUNG)
  // =========================================================================
  const [dsBenhNang, setDsBenhNang] = useState([
    { 
      id: 1, stt: '1', hoTen: '', thongTinPhu: '', chanDoan: '', 
      coCanhBao: [], 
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
        khoa: 'GayMeHoiSuc',
        capNhatLuc: new Date().toISOString(),
        tongPhauThuat: tongPT,
        tongThuThuat: tongTT,
        caTruc,
        soLieu,
        danhSachCo,
        dsBenhNang,
        thongBao,
        yKien,
      };
      await Promise.resolve(luuDuLieu(STORAGE_KEY_GMHS, payload));
      await saveDashboardMetricForDate(DASHBOARD_METRIC_KEY.GAY_ME_HOI_SUC, tongPT + tongTT);
      await recordBenhTheoDoiSnapshot({
        sourceId: 'GAY_ME_HOI_SUC',
        sourceLabel: 'Gây mê Hồi sức',
        snapshotAt: payload.capNhatLuc,
        cases: dsBenhNang
          .filter((item) => String(item.hoTen || '').trim())
          .map((item) => ({
            benhNhan: item.hoTen,
            khoa: 'Gây mê Hồi sức',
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
      Alert.alert('Th\u00e0nh c\u00f4ng', 'D\u1eef li\u1ec7u GMHS, nh\u00e2n s\u1ef1 tr\u1ef1c v\u00e0 n\u1ed9i dung th\u1ea3o lu\u1eadn \u0111\u00e3 \u0111\u01b0\u1ee3c \u0111\u1ed3ng b\u1ed9.');
    } catch (_error) {
      Alert.alert('\u004c\u1ed7i', 'Kh\u00f4ng th\u1ec3 l\u01b0u s\u1ed1 li\u1ec7u dashboard cho G\u00e2y m\u00ea h\u1ed3i s\u1ee9c.');
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.formHeader}>
        <Text style={styles.formTitle}>BÁO CÁO: KHOA GÂY MÊ HỒI SỨC</Text>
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

      {/* ================= PHẦN II: THỐNG KÊ PT - TT (Giữ nguyên) ================= */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>II. THỐNG KÊ CÔNG SUẤT PHÒNG MỔ</Text>
        <View style={styles.statsRow}>
          <View style={styles.statsCol}>
            <Text style={styles.statsGroupTitle}>PHẪU THUẬT (TỔNG: <Text style={{color: '#E3007B'}}>{tongPT}</Text>)</Text>
            {[
              { id: 'MLT', l: 'Mổ lấy thai' },
              { id: 'PT_PK', l: 'Phẫu thuật Phụ khoa' },
              { id: 'PT_DK', l: 'Phẫu thuật Đa khoa' }
            ].map(i => (
              <View key={i.id} style={styles.statInputRow}>
                <Text style={styles.label}>{i.l}</Text>
                <TextInput style={styles.numInput} keyboardType="numeric" value={String(soLieu[i.id])} onChangeText={(v) => handleUpdateSoLieu(i.id, v)} />
              </View>
            ))}
          </View>

          <View style={styles.statsCol}>
            <Text style={[styles.statsGroupTitle, {color: '#0284C7'}]}>THỦ THUẬT (TỔNG: <Text style={{color: '#0284C7'}}>{tongTT}</Text>)</Text>
            {[
              { id: 'TT_SK', l: 'Thủ thuật Sản khoa' },
              { id: 'TT_PK', l: 'Thủ thuật Phụ khoa' },
              { id: 'TT_DK', l: 'Thủ thuật Đa khoa' }
            ].map(i => (
              <View key={i.id} style={styles.statInputRow}>
                <Text style={styles.label}>{i.l}</Text>
                <TextInput style={[styles.numInput, {borderColor: '#0284C7'}]} keyboardType="numeric" value={String(soLieu[i.id])} onChangeText={(v) => handleUpdateSoLieu(i.id, v)} />
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* ================= PHẦN III: BÀN GIAO HẬU PHẪU (Giữ nguyên) ================= */}
      <View style={styles.sectionCard}>
        <View style={styles.headerBetween}>
          <Text style={[styles.sectionTitle, { color: '#DC2626' }]}>III. BÀN GIAO CA HẬU PHẪU / HỒI SỨC CHÚ Ý (SBAR)</Text>
          <Text style={styles.countText}>Số ca: {dsBenhNang.length}</Text>
        </View>

        {dsBenhNang.map((item, index) => (
          <View key={item.id} style={styles.sbarCard}>
            <View style={styles.sbarHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text style={styles.sbarNumber}>#{index + 1}</Text>
                <TextInput style={[styles.sbarInputTitle, { width: 250 }]} placeholder="HỌ TÊN BỆNH NHÂN" value={item.hoTen} onChangeText={(v) => handleCellChange(item.id, 'hoTen', v)} />
                <TextInput style={[styles.sbarInputTitle, { width: 150 }]} placeholder="Tuổi / Ekip mổ" value={item.thongTinPhu} onChangeText={(v) => handleCellChange(item.id, 'thongTinPhu', v)} />
              </View>
              <TouchableOpacity onPress={() => setDsBenhNang(dsBenhNang.filter(p => p.id !== item.id))}><Text style={{ color: '#EF4444', fontWeight: 'bold' }}>Xóa</Text></TouchableOpacity>
            </View>

            <View style={styles.sbarBody}>
              <View style={{ flex: 1, paddingRight: 15, borderRightWidth: 1, borderColor: '#E2E8F0' }}>
                <Text style={styles.sbarLabel}>PHÂN LOẠI (CHỌN NHIỀU CỜ)</Text>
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
                  <TextInput style={styles.tagInput} placeholder="Thêm phân loại..." value={newTagLabel} onChangeText={setNewTagLabel} />
                  <TouchableOpacity style={styles.tagAddBtn} onPress={handleAddTag}><Text style={styles.tagAddBtnText}>+</Text></TouchableOpacity>
                </View>

                <Text style={[styles.sbarLabel, { marginTop: 15 }]}>CHẨN ĐOÁN / PP VÔ CẢM</Text>
                <TextInput style={styles.sbarTextArea} multiline placeholder="VD: Mổ lấy thai lần 2 - Tê tủy sống..." value={item.chanDoan} onChangeText={(v) => handleCellChange(item.id, 'chanDoan', v)} />
              </View>

              <View style={{ flex: 2, paddingLeft: 15 }}>
                {['S', 'B', 'A', 'R'].map(type => (
                  <View key={type} style={styles.sbarRow}>
                    <Text style={styles.sbarLetter}>{type}</Text>
                    <TextInput 
                      style={[styles.sbarTextInput, type === 'R' && {borderColor: '#EF4444', borderBottomWidth: 2}]} 
                      placeholder={type === 'S' ? "Tình huống hiện tại..." : type === 'B' ? "Diễn biến trong mổ/Tiền sử..." : type === 'A' ? "Đánh giá hồi tỉnh/Sinh hiệu..." : "Y lệnh theo dõi sát..."}
                      value={item[`${type}_TinhHuong`] || item[`${type}_NenTang`] || item[`${type}_DanhGia`] || item[`${type}_DeXuat`]} 
                      onChangeText={(v) => handleCellChange(item.id, type === 'S' ? 'S_TinhHuong' : type === 'B' ? 'B_NenTang' : type === 'A' ? 'A_DanhGia' : 'R_DeXuat', v)}
                    />
                  </View>
                ))}
              </View>
            </View>
          </View>
        ))}
        
        <TouchableOpacity style={styles.btnAddRow} onPress={handleAddRow}><Text style={styles.btnTextBlue}>+ Thêm ca bàn giao hậu phẫu</Text></TouchableOpacity>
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
          placeholder="Lưu ý nội bộ khoa GMHS..." 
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
          placeholder="Nhập nội dung thảo luận buổi giao ban hoặc dặn dò tua trực..." 
        />
      </View>

      <TouchableOpacity style={styles.btnSubmit} onPress={handleSyncData}>
        <Text style={styles.btnTextSubmit}>💾 XÁC NHẬN BÁO CÁO GMHS</Text>
      </TouchableOpacity>
      <View style={{ height: 50 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', padding: 20, margin: 20, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', elevation: 2 },
  formHeader: { borderBottomWidth: 2, borderBottomColor: '#E3007B', paddingBottom: 15, marginBottom: 20 },
  formTitle: { fontFamily: 'System', fontSize: 22, fontWeight: 'bold', color: '#1E293B' },
  sectionCard: { backgroundColor: '#F8FAFC', padding: 20, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 20 },
  sectionTitle: { fontFamily: 'System', fontSize: 16, fontWeight: 'bold', color: '#0369A1', marginBottom: 15, textTransform: 'uppercase' },
  
  // Ca trực layout
  caTrucRow: { flexDirection: 'row', gap: 10 },
  caTrucCol: { flex: 1 },
  caSubTitle: { fontSize: 13, fontWeight: 'bold', color: '#B45309', marginBottom: 10 },
  inputGroupShift: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  miniLabelShift: { fontSize: 12, width: 80, color: '#000000' },
  textInputShift: { flex: 1, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', padding: 5, borderRadius: 4, fontSize: 13 },

  statsRow: { flexDirection: 'row', gap: 30 },
  statsCol: { flex: 1 },
  statsGroupTitle: { fontFamily: 'System', fontSize: 14, fontWeight: 'bold', color: '#E3007B', marginBottom: 10, borderBottomWidth: 1, paddingBottom: 5, borderColor: '#E2E8F0' },
  statInputRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  label: { fontFamily: 'System', fontSize: 13, color: '#000000' },
  numInput: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E3007B', borderRadius: 4, width: 70, textAlign: 'right', padding: 6, fontWeight: 'bold', fontSize: 16 },
  
  sbarCard: { backgroundColor: '#FFF', borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1', marginBottom: 20 },
  sbarHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, backgroundColor: '#F1F5F9', borderBottomWidth: 1, borderColor: '#CBD5E1', alignItems: 'center' },
  sbarNumber: { fontWeight: '900', color: '#000000', fontSize: 16 },
  sbarInputTitle: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', padding: 6, borderRadius: 4, fontSize: 14, fontWeight: 'bold' },
  sbarBody: { flexDirection: 'row', padding: 15 },
  sbarLabel: { fontSize: 11, fontWeight: 'bold', color: '#000000', marginBottom: 8 },
  tagWrapper: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  tagCo: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 15, paddingHorizontal: 12, paddingVertical: 6 },
  tagText: { fontSize: 11, fontWeight: 'bold', color: '#000000' },
  btnSmallDel: { position: 'absolute', top: -5, right: -5, backgroundColor: '#64748B', width: 14, height: 14, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  xText: { color: '#FFF', fontSize: 8, fontWeight: 'bold' },
  addTagContainer: { flexDirection: 'row', marginTop: 12, gap: 5 },
  tagInput: { flex: 1, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 4, padding: 6, fontSize: 12, backgroundColor: '#FFF' },
  tagAddBtn: { backgroundColor: '#0284C7', width: 35, borderRadius: 4, justifyContent: 'center', alignItems: 'center' },
  tagAddBtnText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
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
