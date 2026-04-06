import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { luuDuLieu } from '../../../gb_shared/TienIchLuuTru';
import { saveDashboardMetricForDate, DASHBOARD_METRIC_KEY } from '../../../gb_shared/DashboardMetricStore';
import { recordBenhTheoDoiSnapshot } from '../../../gb_shared/BenhTheoDoiStore.jsx';

// Mảng màu dự phòng cho thẻ Cờ tự tạo thêm
const COLORS_PALETTE = ['#059669', '#2563EB', '#D946EF', '#EAB308', '#EA580C', '#DC2626', '#0284C7', '#4F46E5', '#9333EA'];
const STORAGE_KEY_SAN_NOI_TRU = 'GB_KLS_SAN_NOI_TRU_REPORT';

export default function KhoaSanNoiTru() {
  // =========================================================================
  // 1. STATE: THÀNH PHẦN CA TRỰC (MỚI)
  // =========================================================================
  const [caTruc, setCaTruc] = useState({
    ngayBS: '', ngayDD: '',
    demBS: '', demDD: ''
  });

  // =========================================================================
  // 2. STATE: SỐ LIỆU TỔNG QUAN (Đặc thù Khoa Sản & Phụ)
  // =========================================================================
  const [soLieu, setSoLieu] = useState({
    SAN_CU: 0, SAN_NHAP: 0, SAN_RA: 0, SAN_CK: 0,
    PHU_CU: 0, PHU_NHAP: 0, PHU_RA: 0, PHU_CK: 0,
    MO_PHIEN: 0, MO_CAPCUU: 0, DE_THUONG: 0, DE_CHITHI: 0
  });

  const getNum = (val) => Number(val) || 0;
  const tongSan = getNum(soLieu.SAN_CU) + getNum(soLieu.SAN_NHAP) - getNum(soLieu.SAN_RA) - getNum(soLieu.SAN_CK);
  const tongPhu = getNum(soLieu.PHU_CU) + getNum(soLieu.PHU_NHAP) - getNum(soLieu.PHU_RA) - getNum(soLieu.PHU_CK);

  // =========================================================================
  // 3. STATE & LOGIC: QUẢN LÝ DANH MỤC CỜ (ĐỘNG - CHỌN NHIỀU)
  // =========================================================================
  const [danhSachCo, setDanhSachCo] = useState([
    { id: 'SAN', label: 'Bệnh Sản', color: '#22C55E' },      // Xanh lá
    { id: 'PHU', label: 'Bệnh Phụ', color: '#DB2777' },      // Hồng cánh sen
    { id: 'TSG', label: 'Tiền sản giật', color: '#DC2626' },
    { id: 'DUOI', label: 'Dư ối/Đa ối', color: '#0EA5E9' },
    { id: 'DATHAI', label: 'Đa thai', color: '#8B5CF6' },
    { id: 'MO_CU', label: 'Vết mổ cũ', color: '#F59E0B' }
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
  // 4. STATE: DANH SÁCH BÀN GIAO SBAR & THÔNG BÁO (BỔ SUNG)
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
          coCanhBao: currentFlags.includes(tagId) ? currentFlags.filter(id => id !== tagId) : [...currentFlags, tagId]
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
        khoa: 'SanNoiTru',
        capNhatLuc: new Date().toISOString(),
        tongSan,
        tongPhu,
        caTruc,
        soLieu,
        danhSachCo,
        dsBenhNang,
        thongBao,
        yKien,
      };
      await Promise.resolve(luuDuLieu(STORAGE_KEY_SAN_NOI_TRU, payload));
      await saveDashboardMetricForDate(DASHBOARD_METRIC_KEY.SAN, tongSan + tongPhu);
      await recordBenhTheoDoiSnapshot({
        sourceId: 'SAN_NOI_TRU',
        sourceLabel: 'Khoa Sản nội trú',
        snapshotAt: payload.capNhatLuc,
        cases: dsBenhNang
          .filter((item) => String(item.hoTen || '').trim())
          .map((item) => ({
            benhNhan: item.hoTen,
            khoa: 'Khoa Sản nội trú',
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
      Alert.alert('\u0110\u1ed3ng b\u1ed9 th\u00e0nh c\u00f4ng', 'D\u1eef li\u1ec7u ca tr\u1ef1c, s\u1ed1 li\u1ec7u l\u00e2m s\u00e0ng v\u00e0 b\u00e0n giao SBAR Khoa S\u1ea3n \u0111\u00e3 \u0111\u01b0\u1ee3c c\u1eadp nh\u1eadt.');
    } catch (_error) {
      Alert.alert('\u004c\u1ed7i', 'Kh\u00f4ng th\u1ec3 l\u01b0u s\u1ed1 li\u1ec7u dashboard cho S\u1ea3n.');
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.formHeader}>
        <Text style={styles.formTitle}>BÁO CÁO: KHOA SẢN NỘI TRÚ</Text>
      </View>

      {/* ================= PHẦN I: THÀNH PHẦN CA TRỰC (MỚI) ================= */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>I. THÀNH PHẦN CA TRỰC</Text>
        <View style={styles.caTrucRow}>
          <View style={styles.caTrucCol}>
            <Text style={styles.caSubTitle}>☀️ TRỰC NGÀY</Text>
            <View style={styles.inputGroupShift}>
              <Text style={styles.miniLabelShift}>Bác sĩ:</Text>
              <TextInput style={styles.textInputShift} value={caTruc.ngayBS} onChangeText={(t) => setCaTruc({...caTruc, ngayBS: t})} placeholder="BS trực ngày..." />
            </View>
            <View style={styles.inputGroupShift}>
              <Text style={styles.miniLabelShift}>Điều dưỡng:</Text>
              <TextInput style={styles.textInputShift} value={caTruc.ngayDD} onChangeText={(t) => setCaTruc({...caTruc, ngayDD: t})} placeholder="ĐD trực ngày..." />
            </View>
          </View>
          <View style={[styles.caTrucCol, {borderLeftWidth: 1, borderLeftColor: '#E2E8F0', paddingLeft: 15}]}>
            <Text style={styles.caSubTitle}>🌙 TRỰC ĐÊM</Text>
            <View style={styles.inputGroupShift}>
              <Text style={styles.miniLabelShift}>Bác sĩ:</Text>
              <TextInput style={styles.textInputShift} value={caTruc.demBS} onChangeText={(t) => setCaTruc({...caTruc, demBS: t})} placeholder="BS trực đêm..." />
            </View>
            <View style={styles.inputGroupShift}>
              <Text style={styles.miniLabelShift}>Điều dưỡng:</Text>
              <TextInput style={styles.textInputShift} value={caTruc.demDD} onChangeText={(t) => setCaTruc({...caTruc, demDD: t})} placeholder="ĐD trực đêm..." />
            </View>
          </View>
        </View>
      </View>

      {/* ================= PHẦN II: THỐNG KÊ SẢN - PHỤ (GIỮ NGUYÊN) ================= */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>II. THỐNG KÊ LƯU LƯỢNG SẢN - PHỤ</Text>
        <View style={styles.statsRow}>
          <View style={styles.statsCol}>
            <Text style={styles.statsGroupTitle}>BỆNH SẢN (HIỆN CÓ: <Text style={{color: '#22C55E'}}>{tongSan}</Text>)</Text>
            {[{id:'SAN_CU', l:'Bệnh cũ'}, {id:'SAN_NHAP', l:'Nhập viện'}, {id:'SAN_RA', l:'Xuất viện'}, {id:'SAN_CK', l:'Chuyển khoa'}].map(i => (
              <View key={i.id} style={styles.statInputRow}>
                <Text style={styles.label}>{i.l}</Text>
                <TextInput style={styles.numInput} keyboardType="numeric" value={String(soLieu[i.id])} onChangeText={(v) => handleUpdateSoLieu(i.id, v)} />
              </View>
            ))}
          </View>

          <View style={styles.statsCol}>
            <Text style={[styles.statsGroupTitle, {color: '#DB2777'}]}>BỆNH PHỤ (HIỆN CÓ: <Text style={{color: '#DB2777'}}>{tongPhu}</Text>)</Text>
            {[{id:'PHU_CU', l:'Bệnh cũ'}, {id:'PHU_NHAP', l:'Nhập viện'}, {id:'PHU_RA', l:'Xuất viện'}, {id:'PHU_CK', l:'Chuyển khoa'}].map(i => (
              <View key={i.id} style={styles.statInputRow}>
                <Text style={styles.label}>{i.l}</Text>
                <TextInput style={[styles.numInput, {borderColor: '#DB2777'}]} keyboardType="numeric" value={String(soLieu[i.id])} onChangeText={(v) => handleUpdateSoLieu(i.id, v)} />
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* ================= PHẦN III: BÀN GIAO SBAR (GIỮ NGUYÊN) ================= */}
      <View style={styles.sectionCard}>
        <View style={styles.headerBetween}>
          <Text style={[styles.sectionTitle, { color: '#DC2626' }]}>III. BÀN GIAO SẢN PHỤ CHÚ Ý (SBAR)</Text>
          <Text style={styles.countText}>Số ca: {dsBenhNang.length}</Text>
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

                <Text style={[styles.sbarLabel, { marginTop: 15 }]}>CHẨN ĐOÁN</Text>
                <TextInput style={styles.sbarTextArea} multiline placeholder="Ghi rõ tình trạng sản phụ..." value={item.chanDoan} onChangeText={(v) => handleCellChange(item.id, 'chanDoan', v)} />
              </View>

              <View style={{ flex: 2, paddingLeft: 15 }}>
                {['S', 'B', 'A', 'R'].map(type => (
                  <View key={type} style={styles.sbarRow}>
                    <Text style={styles.sbarLetter}>{type}</Text>
                    <TextInput 
                      style={[styles.sbarTextInput, type === 'R' && {borderColor: '#EF4444', borderBottomWidth: 2}]} 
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
        
        <TouchableOpacity style={styles.btnAddRow} onPress={handleAddRow}><Text style={styles.btnTextBlue}>+ Thêm ca bàn giao Sản/Phụ</Text></TouchableOpacity>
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
          placeholder="Lưu ý nội bộ khoa Sản..." 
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
          placeholder="Nhập nội dung thảo luận buổi giao ban hoặc dặn dò kíp trực..." 
        />
      </View>

      <TouchableOpacity style={styles.btnSubmit} onPress={handleSyncData}>
        <Text style={styles.btnTextSubmit}>💾 ĐỒNG BỘ BÁO CÁO KHOA SẢN</Text>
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
  
  // Ca trực layout
  caTrucRow: { flexDirection: 'row', gap: 10 },
  caTrucCol: { flex: 1 },
  caSubTitle: { fontSize: 13, fontWeight: 'bold', color: '#B45309', marginBottom: 10 },
  inputGroupShift: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  miniLabelShift: { fontSize: 12, width: 80, color: '#000000' },
  textInputShift: { flex: 1, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', padding: 5, borderRadius: 4, fontSize: 13 },

  statsRow: { flexDirection: 'row', gap: 30 },
  statsCol: { flex: 1 },
  statsGroupTitle: { fontFamily: 'System', fontSize: 14, fontWeight: 'bold', color: '#22C55E', marginBottom: 10, borderBottomWidth: 1, paddingBottom: 5, borderColor: '#E2E8F0' },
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
