import React, { useEffect, useState } from 'react';

import { Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { FONT_CHU, MAU_SAC } from '../../cau-hinh/hang-so-he-thong';
import { tongHopHoSoDinhDuong } from './dd_api';
import { formatGioiTinh, formatNgayGio } from './dd_tien_ich';

function renderList(title, rows = []) {
  return (
    <View style={s.block}>
      <Text style={s.blockTitle}>{title}</Text>
      {rows.length === 0 && <Text style={s.empty}>Không có dữ liệu.</Text>}
      {rows.slice(0, 5).map((r, idx) => (
        <View key={`${title}-${idx}`} style={s.rowItem}>
          <Text style={s.rowHead}>{formatNgayGio(r.thoiGianChiDinh || r.thoiGianSangLoc || r.thoiGian)}</Text>
          <Text style={s.rowBody}>{r.tenCheDoAn || r.ketQua?.muc || r.lyDo || r.noiDung || '-'}</Text>
        </View>
      ))}
    </View>
  );
}

export default function DdTabTongHopInAn({ benhNhan } = {}) {
  const [maBN, setMaBN] = useState('');
  const [hoSo, setHoSo] = useState(null);
  const [dangTai, setDangTai] = useState(false);

  // Tự động điền mã BN từ shared state
  useEffect(() => {
    if (benhNhan?.maBN) setMaBN(benhNhan.maBN);
  }, [benhNhan?.maBN]);

  const taiHoSo = async () => {
    if (!maBN.trim()) return;
    setDangTai(true);
    try {
      const data = await tongHopHoSoDinhDuong(maBN.trim());
      setHoSo(data);
    } finally {
      setDangTai(false);
    }
  };

  const inHoSo = () => {
    if (Platform.OS === 'web') {
      globalThis.print();
    }
  };

  const bn = hoSo?.ncpGanNhat || hoSo?.sangLocGanNhat || null;

  return (
    <ScrollView style={s.container} contentContainerStyle={s.scroll}>
      <Text style={s.pageTitle}>Tổng hợp & In ấn hồ sơ dinh dưỡng</Text>
      <Text style={s.pageSub}>In kết quả tư vấn cho khách hàng và lưu hồ sơ.</Text>

      <View style={s.card}>
        <Text style={s.label}>Mã bệnh nhân</Text>
        <TextInput style={s.input} value={maBN} onChangeText={setMaBN} placeholder="BN-00001" />
        <View style={s.actionRow}>
          <TouchableOpacity style={[s.btn, dangTai && s.disabled]} onPress={taiHoSo} disabled={dangTai}>
            <Text style={s.btnText}>{dangTai ? 'Đang tải...' : 'Tổng hợp hồ sơ'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.btnDark} onPress={inHoSo}>
            <Text style={s.btnDarkText}>In hồ sơ</Text>
          </TouchableOpacity>
        </View>
      </View>

      {hoSo && (
        <View style={s.card}>
          <Text style={s.cardTitle}>Thông tin tổng quan</Text>
          {/* Thông tin hành chính từ shared benhNhan hoặc từ hồ sơ Firestore */}
          <Text style={s.infoHead}>A — Định danh bệnh nhân</Text>
          <Text style={s.info}>Mã BN: {benhNhan?.maBN || bn?.maBN || maBN}</Text>
          <Text style={s.info}>Họ tên: {benhNhan?.tenBN || bn?.tenBN || '-'}</Text>
          <Text style={s.info}>Ngày sinh: {benhNhan?.ngaySinh || '-'}</Text>
          <Text style={s.info}>Giới tính: {formatGioiTinh(benhNhan?.gioiTinh || bn?.gioiTinh)}</Text>
          <Text style={s.info}>Tuổi: {benhNhan?.tuoi || bn?.tuoi || '-'}</Text>
          <Text style={s.info}>CCCD: {benhNhan?.soCCCD ? `****${benhNhan.soCCCD.slice(-4)}` : '-'}</Text>
          <Text style={s.info}>SĐT: {benhNhan?.soDienThoai || '-'}</Text>
          <Text style={s.info}>Địa chỉ: {[benhNhan?.diaChi_phuong, benhNhan?.diaChi_huyen, benhNhan?.diaChi_tinh].filter(Boolean).join(', ') || '-'}</Text>
          {benhNhan?.maBHYT ? (
            <>
              <Text style={s.infoHead}>B — BHYT</Text>
              <Text style={s.info}>Thẻ BHYT: {benhNhan.maBHYT}</Text>
              <Text style={s.info}>Hiệu lực: {benhNhan.bhytTuNgay || '-'} → {benhNhan.bhytDenNgay || '-'}</Text>
              <Text style={s.info}>Nơi KCB: {benhNhan.noiKCBBanDau || '-'}</Text>
            </>
          ) : null}
          <Text style={s.infoHead}>C — Chuyên môn</Text>
          <Text style={s.info}>Lý do khám: {benhNhan?.lyDoKham || '-'}</Text>
          <Text style={s.info}>Dị ứng: {benhNhan?.tienSuDiUng || '-'}</Text>
          <Text style={s.info}>Tiền sử cá nhân: {benhNhan?.tienSuBenhCaNhan || '-'}</Text>
          <Text style={s.info}>Sinh tồn: M {benhNhan?.mach || '-'} | T° {benhNhan?.nhietDo || '-'} | HA {benhNhan?.huyetAp || '-'} | NT {benhNhan?.nhipTho || '-'} | SpO2 {benhNhan?.spO2 || '-'}%</Text>
          <Text style={s.infoHead}>Kết quả điều trị</Text>
          <Text style={s.info}>ICD-10: {hoSo?.ncpGanNhat?.icd10 || benhNhan?.icd10 || '-'}</Text>
          <Text style={s.info}>Mã chế độ ăn: {hoSo?.ncpGanNhat?.maCheDoAn || '-'}</Text>
          <Text style={s.info}>Dạng chế biến: {hoSo?.ncpGanNhat?.dangCheBien || '-'}</Text>
          <Text style={s.info}>Kết quả sàng lọc: {hoSo?.sangLocGanNhat?.ketQua?.muc || '-'}</Text>
          <Text style={s.info}>Nguy cơ: {hoSo?.sangLocGanNhat?.ketQua?.nguy_co || '-'}</Text>
          <Text style={s.info}>Theo dõi: {hoSo?.sangLocGanNhat?.ketQua?.theo_doi || '-'}</Text>
          <Text style={s.info}>Lời dặn gần nhất: {hoSo?.ghiChuGanNhat?.noiDung || hoSo?.ncpGanNhat?.ghiChuChiDinh || '-'}</Text>
        </View>
      )}

      {hoSo && renderList('Lịch sử sàng lọc', hoSo.lichSu.dsSangLoc)}
      {hoSo && renderList('Lịch sử NCP', hoSo.lichSu.dsNcp)}
      {hoSo && renderList('Lịch sử hội chẩn', hoSo.lichSu.dsHoiChan)}
      {hoSo && renderList('Nhật ký ghi chú bác sĩ', hoSo.lichSu.dsGhiChu)}

      <View style={s.noteBox}>
        <Text style={s.noteTitle}>Ghi chú vận hành</Text>
        <Text style={s.noteItem}>- Báo cáo này là tổng hợp nhanh để in và tư vấn cho khách hàng.</Text>
        <Text style={s.noteItem}>- Thực đơn chi tiết cấp dưỡng tính cần tách module riêng cho cử nhân dinh dưỡng.</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  scroll: { padding: 14 },
  pageTitle: { fontFamily: FONT_CHU.chinh, fontSize: 20, fontWeight: '700', color: '#0F172A' },
  pageSub: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginBottom: 10 },

  card: { backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', padding: 12, marginBottom: 10 },
  cardTitle: { fontFamily: FONT_CHU.chinh, fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 8 },
  label: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginBottom: 4 },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, backgroundColor: '#F8FAFC', paddingHorizontal: 10, paddingVertical: 8, fontFamily: FONT_CHU.chinh },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  btn: { flex: 1, backgroundColor: MAU_SAC.chinh, borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  btnText: { color: '#FFF', fontFamily: FONT_CHU.chinh, fontWeight: '700' },
  btnDark: { flex: 1, backgroundColor: '#0F172A', borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  btnDarkText: { color: '#FFF', fontFamily: FONT_CHU.chinh, fontWeight: '700' },

  info: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', paddingVertical: 2 },
  infoHead: { fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '700', color: '#1D4ED8', marginTop: 8, marginBottom: 2 },

  block: { backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', padding: 12, marginBottom: 10 },
  blockTitle: { fontFamily: FONT_CHU.chinh, fontSize: 13, fontWeight: '700', color: '#1E293B', marginBottom: 6 },
  empty: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000' },
  rowItem: { borderTopWidth: 1, borderColor: '#F1F5F9', paddingTop: 6, marginTop: 6 },
  rowHead: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000' },
  rowBody: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000' },

  noteBox: { borderWidth: 1, borderColor: '#BBF7D0', backgroundColor: '#F0FDF4', borderRadius: 12, padding: 12, marginBottom: 20 },
  noteTitle: { fontFamily: FONT_CHU.chinh, fontSize: 13, fontWeight: '700', color: '#166534', marginBottom: 4 },
  noteItem: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#166534', paddingVertical: 2 },
  disabled: { opacity: 0.5 },
});

