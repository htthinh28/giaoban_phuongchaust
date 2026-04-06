import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { luuDuLieu } from '../../../gb_shared/TienIchLuuTru';
import * as XLSX from 'xlsx';
import { saveDashboardMetricForDate, DASHBOARD_METRIC_KEY } from '../../../gb_shared/DashboardMetricStore';
import { recordBenhTheoDoiSnapshot } from '../../../gb_shared/BenhTheoDoiStore.jsx';

// Mảng màu dự phòng cho thẻ Cờ
const COLORS_PALETTE = ['#059669', '#2563EB', '#D946EF', '#EAB308', '#EA580C', '#DC2626', '#0284C7', '#4F46E5', '#9333EA'];
const STORAGE_KEY_KHOA_KHAM_CAP_CUU = 'GB_KLS_KHOA_KHAM_CAP_CUU_REPORT';

export default function KhoaKhamCapCuu() {
  // =========================================================================
  // 1. QUẢN LÝ DANH MỤC (Có thể mở rộng linh hoạt)
  // =========================================================================
  const [danhMucBS, setDanhMucBS] = useState(["BS. Bình", "BS. Tú", "BS. Giang", "BS. Đạt"]);
  const [danhMucDD, setDanhMucDD] = useState(["Long", "Trinh", "Quyên", "Uyên", "Như", "Thảo"]);
  const [danhMucXuTri] = useState(["Nhập viện", "Cấp toa", "Không toa", "Chuyển viện", "Từ chối nhập viện"]);
  const [danhSachCo, setDanhSachCo] = useState([
    { id: 'NHI', label: 'Bệnh Nhi', color: '#EA580C' },     // Cam
    { id: 'NOI', label: 'Bệnh Nội', color: '#2563EB' },     // Xanh dương
    { id: 'NGOAI', label: 'Bệnh Ngoại', color: '#DB2777' }, // Cánh sen
  ]);

  const [newStaff, setNewStaff] = useState({ name: '', type: 'BS' });
  const [newTagLabel, setNewTagLabel] = useState('');

  // =========================================================================
  // 2. STATE DỮ LIỆU BÁO CÁO
  // =========================================================================
  const [caTruc, setCaTruc] = useState({ ngayBS: '', ngayDD: '', demBS: '', demDD: '' });
  const [soLieu, setSoLieu] = useState({ 
    SPN: 0, KHH: 0, NHI: 0, DK: 0, TN: 0, KNG: 0, NSTH: 0, NSTMH: 0, 
    CC: 0, NV_CCTH: 0, NV_PK: 0, NV_DK: 0, CV: 0 
  });
  const [danhSach, setDanhSach] = useState([
    { 
      id: 1, stt: '1', hoTen: '', namSinh: '', gioiTinh: '', ngheNghiep: '',
      vaoLuc: '', raLuc: '', phut: 0,
      diaChi: '', chanDoan: '', xuTri: 'Nhập viện', coCanhBao: [] 
    }
  ]);
  const [thongBao, setThongBao] = useState({ vien: '', khoa: '' });
  const [yKien, setYKien] = useState('');

  // TỔNG TỰ ĐỘNG
  const tongNgoaiTru = Object.keys(soLieu).slice(0, 8).reduce((sum, key) => sum + Number(soLieu[key]), 0);
  const tongNhapVien = Object.keys(soLieu).slice(8, 12).reduce((sum, key) => sum + Number(soLieu[key]), 0);

  // =========================================================================
  // 3. LOGIC XỬ LÝ TÍNH TOÁN & DANH MỤC
  // =========================================================================
  
  const tinhSoPhut = (timeIn, timeOut) => {
    try {
      if (!timeIn || !timeOut || !timeIn.includes(':') || !timeOut.includes(':')) return 0;
      const [hIn, mIn] = timeIn.split(':').map(Number);
      const [hOut, mOut] = timeOut.split(':').map(Number);
      const totalIn = hIn * 60 + mIn;
      let totalOut = hOut * 60 + mOut;
      if (totalOut < totalIn) totalOut += 1440; // Qua đêm
      return totalOut - totalIn;
    } catch (_error) { return 0; }
  };

  const handleCellChange = (id, field, value) => {
    setDanhSach(danhSach.map(item => {
      if (item.id === id) {
        let updatedItem = { ...item, [field]: value };
        if (field === 'vaoLuc' || field === 'raLuc') {
          updatedItem.phut = tinhSoPhut(updatedItem.vaoLuc, updatedItem.raLuc);
        }
        return updatedItem;
      }
      return item;
    }));
  };

  const handleAddStaff = () => {
    if (!newStaff.name) return;
    if (newStaff.type === 'BS') setDanhMucBS([...danhMucBS, newStaff.name]);
    else setDanhMucDD([...danhMucDD, newStaff.name]);
    setNewStaff({ ...newStaff, name: '' });
  };

  const toggleTag = (patientId, tagId) => {
    setDanhSach(danhSach.map(p => p.id === patientId ? { 
      ...p, 
      coCanhBao: p.coCanhBao.includes(tagId) ? p.coCanhBao.filter(id => id !== tagId) : [...p.coCanhBao, tagId] 
    } : p));
  };

  const handleAddRow = () => {
    const newId = danhSach.length > 0 ? Math.max(...danhSach.map(d => d.id)) + 1 : 1;
    setDanhSach([...danhSach, { 
      id: newId, stt: String(newId), hoTen: '', namSinh: '', gioiTinh: '', ngheNghiep: '',
      vaoLuc: '', raLuc: '', phut: 0, diaChi: '', chanDoan: '', xuTri: 'Cấp toa', coCanhBao: [] 
    }]);
  };

  
  const handleSyncData = async () => {
    try {
      const payload = {
        khoa: 'KhoaKhamCapCuu',
        capNhatLuc: new Date().toISOString(),
        tongNgoaiTru,
        tongNhapVien,
        danhMucBS,
        danhMucDD,
        danhMucXuTri,
        danhSachCo,
        caTruc,
        soLieu,
        danhSach,
        thongBao,
        yKien,
      };
      await Promise.resolve(luuDuLieu(STORAGE_KEY_KHOA_KHAM_CAP_CUU, payload));
      await saveDashboardMetricForDate(DASHBOARD_METRIC_KEY.KHOA_KHAM, tongNgoaiTru);
      await recordBenhTheoDoiSnapshot({
        sourceId: 'KHOA_KHAM_CAP_CUU',
        sourceLabel: 'Khoa Khám bệnh - Cấp cứu',
        snapshotAt: payload.capNhatLuc,
        cases: danhSach
          .filter((item) => String(item.hoTen || '').trim() && ((item.coCanhBao || []).length > 0 || item.xuTri === 'Nhập viện'))
          .map((item) => ({
            benhNhan: item.hoTen,
            khoa: 'Khoa Khám bệnh - Cấp cứu',
            chanDoan: item.chanDoan,
            coCanhBao: (item.coCanhBao || []).map((tagId) => danhSachCo.find((tag) => tag.id === tagId)?.label).filter(Boolean),
            dienTienMoiNhat: `Xử trí: ${item.xuTri}. Thời gian lưu: ${item.phut} phút.`,
          })),
      });
      Alert.alert('X\u00e1c nh\u1eadn', '\u0110\u00e3 l\u01b0u v\u00e0 \u0111\u1ed3ng b\u1ed9 b\u00e1o c\u00e1o giao ban ER!');
    } catch (_error) {
      Alert.alert('\u004c\u1ed7i', 'Kh\u00f4ng th\u1ec3 l\u01b0u s\u1ed1 li\u1ec7u dashboard cho Khoa kh\u00e1m.');
    }
  };
  const handleExportExcel = () => {
    const data = danhSach.map(p => ({
      STT: p.stt, "HỌ TÊN": p.hoTen, "NĂM SINH": p.namSinh, "GIỚI": p.gioiTinh, "NGHỀ NGHIỆP": p.ngheNghiep,
      "VÀO": p.vaoLuc, "RA": p.raLuc, "SỐ PHÚT": p.phut, "XỬ TRÍ": p.xuTri, "CHẨN ĐOÁN": p.chanDoan,
      "PHÂN LOẠI": p.coCanhBao.map(id => danhSachCo.find(c => c.id === id)?.label).join(', ')
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "BaoCaoER");
    XLSX.writeFile(wb, `GiaoBan_KhoaKham_${Date.now()}.xlsx`);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.formHeader}><Text style={styles.formTitle}>BÁO CÁO: KHOA KHÁM BỆNH - CẤP CỨU</Text></View>

      {/* SECTION I: THÀNH PHẦN CA TRỰC */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>I. THÀNH PHẦN CA TRỰC</Text>
        <View style={styles.caTrucGrid}>
          <View style={styles.caBox}>
            <Text style={styles.caLabel}>☀️ CA NGÀY</Text>
            <View style={styles.inputRow}>
              <Text style={styles.miniLabel}>Bác sĩ:</Text>
              <select style={styles.htmlSelect} value={caTruc.ngayBS} onChange={(e) => setCaTruc({...caTruc, ngayBS: e.target.value})}>
                <option value="">-- Chọn BS --</option>
                {danhMucBS.map(bs => <option key={bs} value={bs}>{bs}</option>)}
              </select>
            </View>
            <View style={styles.inputRow}>
              <Text style={styles.miniLabel}>Đ.Dưỡng:</Text>
              <select style={styles.htmlSelect} value={caTruc.ngayDD} onChange={(e) => setCaTruc({...caTruc, ngayDD: e.target.value})}>
                <option value="">-- Chọn ĐD --</option>
                {danhMucDD.map(dd => <option key={dd} value={dd}>{dd}</option>)}
              </select>
            </View>
          </View>
          <View style={styles.caBox}>
            <Text style={styles.caLabel}>🌙 CA ĐÊM</Text>
            <View style={styles.inputRow}>
              <Text style={styles.miniLabel}>Bác sĩ:</Text>
              <select style={styles.htmlSelect} value={caTruc.demBS} onChange={(e) => setCaTruc({...caTruc, demBS: e.target.value})}>
                <option value="">-- Chọn BS --</option>
                {danhMucBS.map(bs => <option key={bs} value={bs}>{bs}</option>)}
              </select>
            </View>
            <View style={styles.inputRow}>
              <Text style={styles.miniLabel}>Đ.Dưỡng:</Text>
              <select style={styles.htmlSelect} value={caTruc.demDD} onChange={(e) => setCaTruc({...caTruc, demDD: e.target.value})}>
                <option value="">-- Chọn ĐD --</option>
                {danhMucDD.map(dd => <option key={dd} value={dd}>{dd}</option>)}
              </select>
            </View>
          </View>
        </View>

        <View style={styles.addStaffBox}>
          <TextInput style={styles.miniInput} placeholder="Tên nhân sự mới..." value={newStaff.name} onChangeText={t => setNewStaff({...newStaff, name: t})} />
          <TouchableOpacity style={styles.btnType} onPress={() => setNewStaff({...newStaff, type: newStaff.type === 'BS' ? 'DD' : 'BS'})}>
            <Text style={styles.btnTypeText}>{newStaff.type}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnAddMini} onPress={handleAddStaff}><Text style={styles.btnTextWhite}>+ Thêm nhân sự</Text></TouchableOpacity>
        </View>
      </View>

      {/* SECTION II: SỐ LIỆU */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>II. THỐNG KÊ SỐ LIỆU (TỰ ĐỘNG CỘNG DỒN)</Text>
        <View style={styles.statsRow}>
          <View style={styles.statsCol}>
            <Text style={styles.statsGroupTitle}>NGOẠI TRÚ (TỔNG: <Text style={{color: '#E3007B'}}>{tongNgoaiTru}</Text>)</Text>
            {['SPN', 'KHH', 'NHI', 'DK', 'TN', 'KNG', 'NSTH', 'NSTMH'].map(k => (
              <View key={k} style={styles.statInputRow}>
                <Text style={styles.label}>{k}</Text>
                <TextInput style={styles.numInput} keyboardType="numeric" value={String(soLieu[k])} onChangeText={(v) => setSoLieu({...soLieu, [k]: v.replace(/[^0-9]/g, '')})} />
              </View>
            ))}
          </View>
          <View style={styles.statsCol}>
            <Text style={styles.statsGroupTitle}>NHẬP VIỆN (TỔNG: <Text style={{color: '#E3007B'}}>{tongNhapVien}</Text>)</Text>
            {['CC', 'NV_CCTH', 'NV_PK', 'NV_DK', 'CV'].map(k => (
              <View key={k} style={styles.statInputRow}>
                <Text style={styles.label}>{k}</Text>
                <TextInput style={[styles.numInput, {borderColor: '#E3007B'}]} keyboardType="numeric" value={String(soLieu[k])} onChangeText={(v) => setSoLieu({...soLieu, [k]: v.replace(/[^0-9]/g, '')})} />
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* SECTION III: DANH SACH NGUOI BENH & PHAN LOAI */}
      <View style={styles.sectionCard}>
        <View style={styles.headerBetween}>
          <Text style={styles.sectionTitle}>III. DANH SÁCH NGƯỜI BỆNH & PHÂN LOẠI</Text>
          <TouchableOpacity style={styles.btnExcel} onPress={handleExportExcel}><Text style={styles.btnTextWhite}>📥 Xuất Excel</Text></TouchableOpacity>
        </View>

        <View style={styles.tagManager}>
          <Text style={styles.miniLabelBold}>DANH MỤC CỜ (CLICK CHỌN ĐỂ GẮN VÀO BỆNH NHÂN):</Text>
          <View style={styles.tagRow}>
            {danhSachCo.map(co => (
              <View key={co.id} style={[styles.tagItem, { backgroundColor: co.color }]}>
                <Text style={styles.tagTextWhite}>{co.label}</Text>
                <TouchableOpacity onPress={() => setDanhSachCo(danhSachCo.filter(c => c.id !== co.id))}><Text style={styles.tagX}>×</Text></TouchableOpacity>
              </View>
            ))}
            <TextInput style={styles.tagInput} placeholder="Thêm cờ mới..." value={newTagLabel} onChangeText={setNewTagLabel} onBlur={() => {
              if(newTagLabel) {
                setDanhSachCo([...danhSachCo, { id: `T${Date.now()}`, label: newTagLabel, color: COLORS_PALETTE[danhSachCo.length % COLORS_PALETTE.length] }]);
                setNewTagLabel('');
              }
            }} />
          </View>
        </View>

        <ScrollView horizontal>
          <View style={{ minWidth: 2000 }}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { width: 50 }]}>STT</Text>
              <Text style={[styles.th, { width: 180 }]}>HỌ TÊN</Text>
              <Text style={[styles.th, { width: 80 }]}>NĂM SINH</Text>
              <Text style={[styles.th, { width: 70 }]}>GIỚI</Text>
              <Text style={[styles.th, { width: 120 }]}>NGHỀ NGHIỆP</Text>
              <Text style={[styles.th, { width: 250 }]}>GẮN CỜ (NHI/NỘI/NGOẠI)</Text>
              <Text style={[styles.th, { width: 100 }]}>VÀO (hh:mm)</Text>
              <Text style={[styles.th, { width: 100 }]}>RA (hh:mm)</Text>
              <Text style={[styles.th, { width: 80 }]}>PHÚT</Text>
              <Text style={[styles.th, { width: 180 }]}>XỬ TRÍ</Text>
              <Text style={[styles.th, { flex: 1 }]}>CHẨN ĐOÁN</Text>
              <Text style={[styles.th, { width: 50 }]}></Text>
            </View>

            {danhSach.map((item) => (
              <View key={item.id} style={styles.tableRow}>
                <TextInput style={[styles.td, { width: 50, textAlign: 'center' }]} value={item.stt} onChangeText={v => handleCellChange(item.id, 'stt', v)} />
                <TextInput style={[styles.td, { width: 180, fontWeight: 'bold' }]} value={item.hoTen} onChangeText={v => handleCellChange(item.id, 'hoTen', v)} />
                <TextInput style={[styles.td, { width: 80, textAlign: 'center' }]} value={item.namSinh} keyboardType="numeric" onChangeText={v => handleCellChange(item.id, 'namSinh', v)} />
                <TextInput style={[styles.td, { width: 70, textAlign: 'center' }]} value={item.gioiTinh} onChangeText={v => handleCellChange(item.id, 'gioiTinh', v)} />
                <TextInput style={[styles.td, { width: 120 }]} value={item.ngheNghiep} onChangeText={v => handleCellChange(item.id, 'ngheNghiep', v)} />
                <View style={[styles.td, { width: 250, flexDirection: 'row', flexWrap: 'wrap', gap: 4 }]}>
                  {danhSachCo.map(co => (
                    <TouchableOpacity 
                      key={co.id} 
                      onPress={() => toggleTag(item.id, co.id)}
                      style={[styles.miniTag, { borderColor: co.color }, item.coCanhBao.includes(co.id) && { backgroundColor: co.color }]}
                    >
                      <Text style={[styles.miniTagText, { color: item.coCanhBao.includes(co.id) ? '#FFF' : co.color }]}>{co.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TextInput style={[styles.td, { width: 100, textAlign: 'center' }]} placeholder="hh:mm" value={item.vaoLuc} onChangeText={v => handleCellChange(item.id, 'vaoLuc', v)} />
                <TextInput style={[styles.td, { width: 100, textAlign: 'center' }]} placeholder="hh:mm" value={item.raLuc} onChangeText={v => handleCellChange(item.id, 'raLuc', v)} />
                <Text style={[styles.td, { width: 80, textAlign: 'center', backgroundColor: '#F1F5F9', fontWeight: 'bold' }]}>{item.phut}</Text>
                <View style={{ width: 180, padding: 5 }}>
                  <select style={styles.htmlSelect} value={item.xuTri} onChange={(e) => handleCellChange(item.id, 'xuTri', e.target.value)}>
                    {danhMucXuTri.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </View>
                <TextInput style={[styles.td, { flex: 1 }]} value={item.chanDoan} onChangeText={v => handleCellChange(item.id, 'chanDoan', v)} />
                <TouchableOpacity style={styles.btnDel} onPress={() => setDanhSach(danhSach.filter(d => d.id !== item.id))}><Text style={styles.btnTextWhite}>X</Text></TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={styles.btnAddRow} onPress={handleAddRow}><Text style={styles.btnTextBlue}>+ Thêm người bệnh mới</Text></TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      {/* ================= PHẦN IV: THÔNG BÁO ================= */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>IV. THÔNG BÁO</Text>
        <View style={styles.textAreaBox}>
          <Text style={styles.miniLabelBold}>1. Thông báo viện, tập đoàn:</Text>
          <TextInput 
            style={styles.textArea} 
            multiline 
            numberOfLines={4} 
            value={thongBao.vien} 
            onChangeText={(t) => setThongBao({...thongBao, vien: t})} 
            placeholder="Nhập nội dung thông báo từ Ban Giám đốc/Tập đoàn..."
          />
        </View>
        <View style={[styles.textAreaBox, { marginTop: 15 }]}>
          <Text style={styles.miniLabelBold}>2. Thông báo khoa:</Text>
          <TextInput 
            style={styles.textArea} 
            multiline 
            numberOfLines={4} 
            value={thongBao.khoa} 
            onChangeText={(t) => setThongBao({...thongBao, khoa: t})} 
            placeholder="Nhập các chỉ đạo nội bộ tại Khoa Khám bệnh..."
          />
        </View>
      </View>

      {/* ================= PHẦN V: Ý KIẾN / THẢO LUẬN ================= */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>V. Ý KIẾN THẢO LUẬN / GÓP Ý / DẶN DÒ</Text>
        <TextInput 
          style={[styles.textArea, { minHeight: 120 }]} 
          multiline 
          value={yKien} 
          onChangeText={setYKien} 
          placeholder="Dặn dò ca trực sau hoặc ý kiến thảo luận trong buổi giao ban..."
        />
      </View>

      <TouchableOpacity style={styles.btnSubmit} onPress={handleSyncData}>
        <Text style={styles.btnTextSubmit}>💾 LƯU & ĐỒNG BỘ GIAO BAN</Text>
      </TouchableOpacity>
      <View style={{ height: 50 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', padding: 20 },
  formHeader: { borderBottomWidth: 2, borderBottomColor: '#E3007B', paddingBottom: 15, marginBottom: 20 },
  formTitle: { fontFamily: 'System', fontSize: 22, fontWeight: 'bold', color: '#1E293B' },
  sectionCard: { backgroundColor: '#F8FAFC', padding: 18, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 25, elevation: 2 },
  sectionTitle: { fontFamily: 'System', fontSize: 15, fontWeight: 'bold', color: '#0369A1', marginBottom: 15, textTransform: 'uppercase' },
  headerBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  caTrucGrid: { flexDirection: 'row', gap: 20 },
  caBox: { flex: 1, backgroundColor: '#FFF', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' },
  caLabel: { fontSize: 14, fontWeight: 'bold', color: '#B45309', marginBottom: 10, textAlign: 'center' },
  inputRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  miniLabel: { fontSize: 12, width: 65, color: '#000000' },
  miniLabelBold: { fontSize: 13, fontWeight: 'bold', color: '#000000', marginBottom: 8 },
  htmlSelect: { width: '100%', padding: 6, borderRadius: 4, border: '1px solid #CBD5E1', fontFamily: 'System' },
  addStaffBox: { flexDirection: 'row', marginTop: 10, gap: 10, borderTopWidth: 1, borderTopColor: '#E2E8F0', paddingTop: 10 },
  miniInput: { flex: 2, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', padding: 6, borderRadius: 4, fontSize: 12 },
  btnType: { backgroundColor: '#64748B', paddingHorizontal: 10, justifyContent: 'center', borderRadius: 4 },
  btnTypeText: { color: '#FFF', fontWeight: 'bold', fontSize: 10 },
  btnAddMini: { flex: 1, backgroundColor: '#0369A1', justifyContent: 'center', alignItems: 'center', borderRadius: 4 },
  statsRow: { flexDirection: 'row', gap: 30 },
  statsCol: { flex: 1 },
  statsGroupTitle: { fontFamily: 'System', fontSize: 14, fontWeight: 'bold', color: '#1E293B', marginBottom: 10, borderBottomWidth: 1, paddingBottom: 5, borderColor: '#CBD5E1' },
  statInputRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  label: { fontFamily: 'System', fontSize: 13, color: '#000000' },
  numInput: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 4, width: 65, textAlign: 'right', padding: 5, fontWeight: 'bold', fontSize: 16 },
  tagManager: { marginBottom: 15, padding: 10, backgroundColor: '#FFF', borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  tagItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 15 },
  tagTextWhite: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
  tagX: { color: '#FFF', marginLeft: 6, fontWeight: 'bold', fontSize: 14 },
  tagInput: { borderBottomWidth: 1, borderColor: '#94A3B8', width: 120, fontSize: 12, padding: 2 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#E2E8F0', padding: 12, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  th: { fontFamily: 'System', fontSize: 11, fontWeight: 'bold', color: '#000000', textAlign: 'center' },
  tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', paddingVertical: 6, alignItems: 'center' },
  td: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E2E8F0', marginHorizontal: 2, padding: 8, fontSize: 13, borderRadius: 4 },
  miniTag: { borderWidth: 1, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
  miniTagText: { fontSize: 10, fontWeight: 'bold' },
  textArea: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 12, fontSize: 14, fontFamily: 'System', color: '#1E293B', textAlignVertical: 'top' },
  btnExcel: { backgroundColor: '#10B981', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 6 },
  btnSubmit: { backgroundColor: '#E3007B', paddingVertical: 18, borderRadius: 10, alignItems: 'center', marginTop: 20 },
  btnTextSubmit: { color: '#FFF', fontWeight: 'bold', fontSize: 18 },
  btnDel: { backgroundColor: '#EF4444', width: 30, height: 30, borderRadius: 4, justifyContent: 'center', alignItems: 'center' },
  btnAddRow: { alignSelf: 'flex-start', marginTop: 15, padding: 10, backgroundColor: '#DBEAFE', borderRadius: 6 },
  btnTextBlue: { color: '#1D4ED8', fontWeight: 'bold' },
  btnTextWhite: { color: '#FFF', fontWeight: 'bold' }
});

