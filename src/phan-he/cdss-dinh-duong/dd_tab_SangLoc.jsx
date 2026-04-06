import React, { useState } from 'react';
import {
  Alert, Platform, ScrollView, StyleSheet, Text,
  TextInput, TouchableOpacity, View,
} from 'react-native';

import { FONT_CHU, MAU_SAC } from '../../cau-hinh/hang-so-he-thong';
import {
  CANH_BAO_24H_JCI, LOAI_DOI_TUONG,
  MNA_CAU_HOI, NRS_MUC_DO_BENH, NRS_TINH_TRANG_DD,
  SANG_LOC_NHI_NHAP_VIEN_CAU_HOI,
  ZSCORE_BMI_T, ZSCORE_CC_T, ZSCORE_CN_CC, ZSCORE_CN_T,
} from './dd_hang_so';
import { giaiMaQRCCCD, layThongTinTiepNhanHIS, luuKetQuaSangLoc } from './dd_api';
import {
  phanLoaiBMI, phanLoaiMNA, phanLoaiNhiNgoaiTru,
  phanLoaiSangLocNhiNhapVien,
  tinhBMI, tinhDiemSangLocNhiNhapVien, tinhGioTuNhapVien, tinhMNA,
  tinhNhuCauDinhDuongTongHop,
  tinhNRS2002, tinhTangCanThaiKy,
} from './dd_tien_ich';

// ── COMPONENT PHỤ: Nhãn radio lựa chọn ──────────────────────────
function RadioOption({ selected, onPress, label, sublabel }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[s.radioRow, selected && s.radioRowSelected]}
      activeOpacity={0.7}
    >
      <View style={[s.radioDot, selected && s.radioDotSelected]} />
      <View style={s.radioText}>
        <Text style={[s.radioLabel, selected && s.radioLabelSelected]}>{label}</Text>
        {sublabel ? <Text style={s.radioSub}>{sublabel}</Text> : null}
      </View>
    </TouchableOpacity>
  );
}

// ── COMPONENT PHỤ: Toggle Yes/No ─────────────────────────────────
function YesNoToggle({ value, onChange, label, sublabel, diem }) {
  return (
    <View style={s.yesNoWrap}>
      <View style={s.yesNoQuestion}>
        <Text style={s.yesNoLabel}>{label}</Text>
        {sublabel ? <Text style={s.yesNoSub}>{sublabel}</Text> : null}
        <Text style={s.yesNoDiem}>(+{diem} điểm nếu Có)</Text>
      </View>
      <View style={s.yesNoButtons}>
        <TouchableOpacity
          onPress={() => onChange(true)}
          style={[s.yesNoBtn, value === true && s.yesNoBtnYes]}
        >
          <Text style={[s.yesNoBtnText, value === true && s.yesNoBtnTextActive]}>Có</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => onChange(false)}
          style={[s.yesNoBtn, value === false && s.yesNoBtnNo]}
        >
          <Text style={[s.yesNoBtnText, value === false && s.yesNoBtnTextActive]}>Không</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── COMPONENT PHỤ: Thẻ kết quả ───────────────────────────────────
function KetQuaCard({ ketQua }) {
  if (!ketQua) return null;
  return (
    <View style={[s.ketQuaCard, { borderLeftColor: ketQua.mau }]}>
      <Text style={s.ketQuaTitle}>Kết quả sàng lọc</Text>
      <View style={[s.ketQuaBadge, { backgroundColor: ketQua.mau }]}>
        <Text style={s.ketQuaBadgeText}>{ketQua.bieu_tuong} {ketQua.muc}</Text>
      </View>
      {ketQua.tongDiem !== undefined && (
        <Text style={s.ketQuaDiem}>{'Tổng điểm: '}<Text style={s.ketQuaDiemNum}>{ketQua.tongDiem}</Text></Text>
      )}
      {ketQua.hanh_dong && <Text style={s.ketQuaAction}>{ketQua.hanh_dong}</Text>}
      {ketQua.khuyen_nghi && <Text style={s.ketQuaAction}>{ketQua.khuyen_nghi}</Text>}
      {ketQua.nguy_co && <Text style={[s.ketQuaAction, s.ketQuaRisk]}>{'Loại nguy cơ: '}{ketQua.nguy_co}</Text>}
      {ketQua.theo_doi && <Text style={[s.ketQuaAction, s.ketQuaFollow]}>{'Theo dõi: '}{ketQua.theo_doi}</Text>}
      {ketQua.trangThai && <Text style={[s.ketQuaAction, { color: ketQua.mauTrangThai }]}>{ketQua.trangThai}</Text>}
      {/* Kế hoạch chăm sóc nội trú nhi */}
      {ketQua.ke_hoach && ketQua.ke_hoach.length > 0 && (
        <View style={{ marginTop: 10 }}>
          <Text style={[s.ketQuaAction, { fontWeight: '700', color: '#1E293B' }]}>{'Kế hoạch chăm sóc/hỗ trợ dinh dưỡng:'}</Text>
          {ketQua.ke_hoach.map((item, i) => (
            <Text key={i} style={[s.ketQuaAction, { marginTop: 3 }]}>{'• '}{item}</Text>
          ))}
        </View>
      )}
      {/* Chi tiết ngoại trú nhi */}
      {ketQua.chi_tiet && ketQua.chi_tiet.length > 0 && (
        <View style={{ marginTop: 10 }}>
          {ketQua.chi_tiet.map((item, i) => (
            <View key={i} style={{ marginBottom: 8 }}>
              <Text style={[s.ketQuaAction, { fontWeight: '700', color: '#1E293B' }]}>{item.chi_so}{': '}{item.phan_loai}</Text>
              <Text style={[s.ketQuaAction, { color: '#1D4ED8' }]}>{'→ '}{item.can_thiep}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

// ── MAIN COMPONENT ──────────────────────────────────────────────
export default function DdTabSangLoc({ benhNhan: bnProp, setBenhNhan: setBnProp } = {}) {
  // Fallback local state khi không được truyền shared state từ parent
  const [bnLocal, setBnLocal] = useState({
    maBN: '', tenBN: '', tuoi: '', gioiTinh: 'NAM',
    canNang: '', chieuCao: '', thoiGianNhapVien: '',
  });
  const bn = bnProp || bnLocal;
  const capNhatBN = (key, val) => (setBnProp || setBnLocal)((p) => ({ ...p, [key]: val }));

  // Loại đối tượng đang chọn
  const [loai, setLoai] = useState('NGUOI_LON');

  // NRS-2002
  const [nrsDD, setNrsDD] = useState(null);  // điểm tình trạng DD
  const [nrsBenh, setNrsBenh] = useState(null);  // điểm mức độ bệnh

  // Nhi khoa — Phiếu DD-04
  const [loaiNhi, setLoaiNhi] = useState('NOI_TRU'); // 'NOI_TRU' | 'NGOAI_TRU'
  const [nhiRisk, setNhiRisk] = useState({ 1: null, 2: null, 3: null, 4: null, 5: null });
  const [nhiZScore, setNhiZScore] = useState({ ccT: null, cnT: null, cnCC: null, bmiT: null });
  const [nhiBenhLy, setNhiBenhLy] = useState(false);

  // MNA-SF
  const [mna, setMna] = useState({ A: null, B: null, C: null, D: null, E: null, F: null });

  // Thai kỳ
  const [thai, setThai] = useState({ tuanThai: '', canTruoc: '', canHienTai: '' });

  // Kết quả
  const [ketQua, setKetQua] = useState(null);
  const [dangLuu, setDangLuu] = useState(false);
  const [maTraCuuHIS, setMaTraCuuHIS] = useState('');
  const [duLieuQR, setDuLieuQR] = useState('');
  const [dangDongBo, setDangDongBo] = useState(false);

  const loaiTiepNhan = (() => {
    if (loai === 'NGUOI_LON' || loai === 'NGUOI_CAO_TUOI') return 'NOI_TRU';
    if (loai === 'TRE_EM') return loaiNhi;
    return bn.thoiGianNhapVien ? 'NOI_TRU' : 'NGOAI_TRU';
  })();

  // ── Computed ─────────────────────────────────────────────────
  const chieuCao_m = bn.chieuCao ? parseFloat(bn.chieuCao) / 100 : null;
  const bmi = tinhBMI(bn.canNang, chieuCao_m);
  const phanLoaiBmiObj = phanLoaiBMI(bmi);
  const gioNhapVien = tinhGioTuNhapVien(bn.thoiGianNhapVien);
  const vuotQua24h = gioNhapVien !== null && gioNhapVien > CANH_BAO_24H_JCI;
  const nhuCauSoBo = tinhNhuCauDinhDuongTongHop({
    canNang: bn.canNang,
    chieuCao: bn.chieuCao,
    tuoi: bn.tuoi,
    gioiTinh: bn.gioiTinh,
    loaiDoiTuong: loai,
  });

  // ── Cập nhật BN ──────────────────────────────────────────────
  const capNhatBNHangLoat = (patch) => {
    (setBnProp || setBnLocal)((p) => ({ ...p, ...patch }));
  };

  const dongBoTuHIS = async () => {
    const maBNLookup = (maTraCuuHIS || bn.maBN || '').trim();
    const soCCCDLookup = (bn.soCCCD || '').trim();
    if (!maBNLookup && !soCCCDLookup) {
      showAlert('Thiếu thông tin', 'Vui lòng nhập mã BN hoặc CCCD để tra cứu HIS.');
      return;
    }
    setDangDongBo(true);
    try {
      const duLieu = await layThongTinTiepNhanHIS({ maBN: maBNLookup, soCCCD: soCCCDLookup });
      if (!duLieu) {
        showAlert('Không tìm thấy', 'Không có dữ liệu tiếp nhận phù hợp trên HIS.');
        return;
      }
      capNhatBNHangLoat({ ...duLieu, tenBN: (duLieu.tenBN || '').toUpperCase() });
      if (duLieu.maBN) setMaTraCuuHIS(duLieu.maBN);
      showAlert('Đồng bộ thành công', 'Đã lấy thông tin hành chánh người bệnh từ HIS.');
    } catch {
      showAlert('Lỗi kết nối', 'Không thể đồng bộ HIS. Vui lòng thử lại.');
    } finally {
      setDangDongBo(false);
    }
  };

  const xuLyQRCCCD = () => {
    const duLieu = giaiMaQRCCCD(duLieuQR);
    if (!duLieu) {
      showAlert('QR không hợp lệ', 'Không đọc được dữ liệu CCCD từ chuỗi QR đã nhập.');
      return;
    }
    capNhatBNHangLoat({ ...duLieu, tenBN: (duLieu.tenBN || bn.tenBN || '').toUpperCase() });
    showAlert('Đã nhận dữ liệu QR', 'Thông tin định danh đã được nạp từ QR CCCD, vui lòng bấm Đồng bộ HIS để hoàn thiện hồ sơ.');
  };

  // ── Tính điểm ────────────────────────────────────────────────
  const tinhDiem = () => {
    if (loai === 'NGUOI_LON' || loai === 'NGUOI_CAO_TUOI') {
      if (loai === 'NGUOI_LON') {
        if (nrsDD === null || nrsBenh === null) {
          showAlert('Thiếu thông tin', 'Vui lòng chọn đầy đủ điểm Phần A và Phần B của NRS-2002.');
          return;
        }
          setKetQua(tinhNRS2002(nrsDD, nrsBenh));
      } else {
        const chuaDu = MNA_CAU_HOI.some(q => mna[q.id] === null || mna[q.id] === undefined);
        if (chuaDu) {
          showAlert('Thiếu thông tin', 'Vui lòng trả lời đủ 6 câu hỏi MNA-SF.');
          return;
        }
        const tong = tinhMNA(mna, MNA_CAU_HOI);
        setKetQua({ ...phanLoaiMNA(tong), tongDiem: tong });
      }
    } else if (loai === 'TRE_EM') {
      if (loaiNhi === 'NOI_TRU') {
        const chuaDu = SANG_LOC_NHI_NHAP_VIEN_CAU_HOI.some(q => nhiRisk[q.id] === null);
        if (chuaDu) {
          showAlert('Thiếu thông tin', 'Vui lòng trả lời đủ 5 câu hỏi sàng lọc nội trú (Phần I Phiếu DD-04).');
          return;
        }
        const tong = tinhDiemSangLocNhiNhapVien(nhiRisk);
        setKetQua(phanLoaiSangLocNhiNhapVien(tong));
      } else {
        if (!nhiZScore.ccT && !nhiZScore.cnT && !nhiZScore.cnCC && !nhiZScore.bmiT && !nhiBenhLy) {
          showAlert('Thiếu thông tin', 'Vui lòng chọn ít nhất một chỉ số nhân trắc để đánh giá.');
          return;
        }
        const tuoiNum = parseFloat(bn.tuoi) || 0;
        setKetQua(phanLoaiNhiNgoaiTru({
          ccT: nhiZScore.ccT,
          cnT: nhiZScore.cnT,
          cnCC: tuoiNum < 5 ? nhiZScore.cnCC : null,
          bmiT: tuoiNum >= 5 ? nhiZScore.bmiT : null,
          benhLy: nhiBenhLy,
        }));
      }
    } else if (loai === 'PHU_NU_CO_THAI') {
      if (!bmi || !thai.tuanThai || !thai.canTruoc || !thai.canHienTai) {
        showAlert('Thiếu thông tin', 'Vui lòng nhập đủ chiều cao, cân nặng trước thai và hiện tại, tuần thai.');
        return;
      }
      const bmiTruoc = tinhBMI(thai.canTruoc, chieuCao_m);
      const res = tinhTangCanThaiKy(bmiTruoc, thai.tuanThai, thai.canHienTai, thai.canTruoc);
      if (!res) return;
      setKetQua({
        muc: res.nhom,
        mau: res.mauNhom,
        bieu_tuong: '📊',
        trangThai: `${res.trangThai}: tăng ${res.tangCanThucTe} kg (khuyến nghị ${res.tangCanDuKien_min}–${res.tangCanDuKien_max} kg tại tuần ${thai.tuanThai})`,
        mauTrangThai: res.mau,
      });
    }
  };

  // ── Lưu kết quả ──────────────────────────────────────────────
  const luuKetQua = async () => {
    if (!ketQua) { showAlert('Chưa tính điểm', 'Vui lòng nhấn "Tính điểm" trước khi lưu.'); return; }
    setDangLuu(true);
    try {
      await luuKetQuaSangLoc({
        maBN: bn.maBN, tenBN: bn.tenBN, tuoi: bn.tuoi, gioiTinh: bn.gioiTinh,
        ngaySinh: bn.ngaySinh,
        soCCCD: bn.soCCCD,
        soDienThoai: bn.soDienThoai,
        diaChi_phuong: bn.diaChi_phuong,
        diaChi_huyen: bn.diaChi_huyen,
        diaChi_tinh: bn.diaChi_tinh,
        maBHYT: bn.maBHYT,
        bhytTuNgay: bn.bhytTuNgay,
        bhytDenNgay: bn.bhytDenNgay,
        noiKCBBanDau: bn.noiKCBBanDau,
        khoaPhong: bn.khoaPhong,
        bacSiChiDinh: bn.bacSiChiDinh,
        canNang: bn.canNang, chieuCao: bn.chieuCao, bmi,
        thoiGianNhapVien: bn.thoiGianNhapVien,
        loaiTiepNhan,
        loaiNhi: loai === 'TRE_EM' ? loaiNhi : null,
        loaiDoiTuong: loai, congCu: LOAI_DOI_TUONG.find(l => l.id === loai)?.cong_cu,
        nhuCauDinhDuongSoBo: nhuCauSoBo,
        ketQua, thoiGianSangLoc: new Date().toISOString(),
      });
      showAlert('Thành công', `Đã lưu kết quả sàng lọc cho bệnh nhân ${bn.tenBN || bn.maBN}.`);
    } catch {
      showAlert('Lỗi', 'Không thể lưu. Vui lòng kiểm tra kết nối mạng.');
    } finally {
      setDangLuu(false);
    }
  };

  function showAlert(title, msg) {
    if (Platform.OS === 'web') { globalThis.alert(`${title}\n${msg}`); return; }
    Alert.alert(title, msg);
  }

  // ── RENDER FORM NRS-2002 ──────────────────────────────────────
  const renderNRS2002 = () => (
    <View>
      <Text style={s.formSectionTitle}>NRS-2002 — Sàng lọc nguy cơ dinh dưỡng</Text>
      <Text style={s.formNote}>Áp dụng cho bệnh nhân nội trú. Bắt buộc trong 24h đầu nhập viện (JCI).</Text>

      <View>
        <Text style={s.subTitle}>Phần A — Tình trạng dinh dưỡng</Text>
        <View>
          {NRS_TINH_TRANG_DD.map(opt => (
            <RadioOption
              key={opt.diem}
              selected={nrsDD === opt.diem}
              onPress={() => setNrsDD(opt.diem)}
              label={opt.nhan}
              sublabel={opt.mo_ta}
            />
          ))}
        </View>
      </View>

      <View>
        <Text style={[s.subTitle, { marginTop: 16 }]}>Phần B — Mức độ bệnh lý</Text>
        <View>
          {NRS_MUC_DO_BENH.map(opt => (
            <RadioOption
              key={opt.diem}
              selected={nrsBenh === opt.diem}
              onPress={() => setNrsBenh(opt.diem)}
              label={opt.nhan}
              sublabel={opt.mo_ta}
            />
          ))}
        </View>
      </View>

      {bn.tuoi && Number.parseInt(bn.tuoi, 10) >= 70 && (
        <View style={s.infoBox}>
          <Text style={s.infoBoxText}>👶 Bệnh nhân ≥ 70 tuổi: tự động cộng thêm +1 điểm (tiêu chí tuổi NRS-2002).</Text>
        </View>
      )}
    </View>
  );

  // ── RENDER FORM SÀNG LỌC NHI (PHIẾU DD-04) ──────────────────
  const renderSangLocNhi = () => {
    const tuoiNum = parseFloat(bn.tuoi) || 0;
    const dungCNCC = tuoiNum > 0 && tuoiNum < 5;
    const dungBMIT = tuoiNum >= 5;

    const ZScoreSelector = ({ label, value, options, onChange }) => (
      <View style={s.nhiZBlock}>
        <Text style={s.nhiZLabel}>{label}</Text>
        <View style={s.nhiZRow}>
          {options.map(opt => (
            <TouchableOpacity
              key={opt.id}
              style={[s.nhiZBtn, value === opt.id && { backgroundColor: opt.mau + '22', borderColor: opt.mau }]}
              onPress={() => onChange(value === opt.id ? null : opt.id)}
            >
              <Text style={[s.nhiZBtnText, value === opt.id && { color: opt.mau, fontWeight: '700' }]}>{opt.nhan}</Text>
              <Text style={[s.nhiZBtnSub, value === opt.id && { color: opt.mau }]}>{opt.mo_ta}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );

    return (
      <View>
        <Text style={s.formSectionTitle}>{'Phiếu DD-04 — Đánh giá dinh dưỡng Nhi khoa'}</Text>
        <Text style={s.formNote}>{'Theo Đồng thuận Hội Nhi khoa Việt Nam 2024 · TT 18/2020/TT-BYT · QĐ 6858/QĐ-BYT'}</Text>

        <View style={s.nhiTypeRow}>
          {[['NOI_TRU', '🏥 Nội trú'], ['NGOAI_TRU', '🚶 Ngoại trú']].map(([id, ten]) => (
            <TouchableOpacity
              key={id}
              style={[s.nhiTypeBtn, loaiNhi === id && s.nhiTypeBtnActive]}
              onPress={() => { setLoaiNhi(id); setKetQua(null); }}
            >
              <Text style={[s.nhiTypeBtnText, loaiNhi === id && s.nhiTypeBtnTextActive]}>{ten}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {loaiNhi === 'NOI_TRU' && (
          <View>
            <Text style={[s.subTitle, { marginTop: 12 }]}>{'Phần I — Sàng lọc nguy cơ SDD cấp'}</Text>
            <Text style={s.formNote}>{'Mỗi yếu tố có = 1 điểm · Tổng 0–5 điểm · Hoàn thành trong 36 giờ nhập viện.'}</Text>
            {SANG_LOC_NHI_NHAP_VIEN_CAU_HOI.map(q => (
              <YesNoToggle
                key={q.id}
                value={nhiRisk[q.id]}
                onChange={val => setNhiRisk(p => ({ ...p, [q.id]: val }))}
                label={`Câu ${q.id}`}
                sublabel={q.noi_dung}
                diem={q.diem_neu_co}
              />
            ))}
            {SANG_LOC_NHI_NHAP_VIEN_CAU_HOI.every(q => nhiRisk[q.id] !== null) && (
              <View style={[s.infoBox, { marginTop: 6 }]}>
                <Text style={s.infoBoxText}>
                  {'📊 Tổng điểm Phần I: '}
                  <Text style={{ fontWeight: '700', fontSize: 16 }}>{tinhDiemSangLocNhiNhapVien(nhiRisk)}{'/5'}</Text>
                  {'  · '}
                  {tinhDiemSangLocNhiNhapVien(nhiRisk) === 0 ? '✅ Nguy cơ thấp' : tinhDiemSangLocNhiNhapVien(nhiRisk) < 5 ? '⚠️ Nguy cơ trung bình' : '🔴 Nguy cơ cao'}
                </Text>
              </View>
            )}

            <Text style={[s.subTitle, { marginTop: 16 }]}>{'Phần III — Đánh giá SDD mạn tính (thấp còi)'}</Text>
            <Text style={s.formNote}>{'Tham khảo kết quả WHO: CC/T so với chuẩn tăng trưởng.'}</Text>
            {[
              ['p3_sdd_nang', 'SDD thấp còi vừa – nặng (CC/T ≤ −2 SD)'],
              ['p3_nguy_co', 'Nguy cơ SDD thấp còi (−2 SD < CC/T ≤ −1 SD)'],
              ['p3_thua_can', 'Thừa cân – Béo phì (CN/CC ≥ 3 SD trẻ < 5t; BMI/T ≥ 2 SD trẻ ≥ 5t)'],
            ].map(([id, label]) => (
              <TouchableOpacity
                key={id}
                style={[s.radioRow, nhiZScore[id] && s.radioRowSelected]}
                onPress={() => setNhiZScore(p => ({ ...p, [id]: !p[id] }))}
                activeOpacity={0.7}
              >
                <View style={[s.radioDot, nhiZScore[id] && s.radioDotSelected]} />
                <Text style={[s.radioLabel, nhiZScore[id] && s.radioLabelSelected, { flex: 1 }]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {loaiNhi === 'NGOAI_TRU' && (
          <View>
            <Text style={[s.subTitle, { marginTop: 12 }]}>{'Chỉ số nhân trắc — Đánh giá tình trạng DD'}</Text>
            <Text style={s.formNote}>{'Chọn dải z-score theo kết quả đo cân, đo chiều cao so chuẩn WHO.'}</Text>
            <ZScoreSelector label="Chiều cao / Tuổi (CC/T) — mọi lứa tuổi" value={nhiZScore.ccT} options={ZSCORE_CC_T} onChange={v => setNhiZScore(p => ({ ...p, ccT: v }))} />
            <ZScoreSelector label="Cân nặng / Tuổi (CN/T) — mọi lứa tuổi" value={nhiZScore.cnT} options={ZSCORE_CN_T} onChange={v => setNhiZScore(p => ({ ...p, cnT: v }))} />
            {dungCNCC && <ZScoreSelector label="Cân nặng / Chiều cao (CN/CC) — trẻ < 5 tuổi" value={nhiZScore.cnCC} options={ZSCORE_CN_CC} onChange={v => setNhiZScore(p => ({ ...p, cnCC: v }))} />}
            {dungBMIT && <ZScoreSelector label="BMI / Tuổi (BMI/T) — trẻ ≥ 5 tuổi" value={nhiZScore.bmiT} options={ZSCORE_BMI_T} onChange={v => setNhiZScore(p => ({ ...p, bmiT: v }))} />}
            {!tuoiNum && (
              <View style={s.infoBox}>
                <Text style={s.infoBoxText}>{'💡 Nhập tuổi để hiển thị đúng chỉ số CN/CC hoặc BMI/T.'}</Text>
              </View>
            )}
            <YesNoToggle
              value={nhiBenhLy === true ? true : nhiBenhLy === false ? false : null}
              onChange={v => setNhiBenhLy(v)}
              label="Bệnh lý"
              sublabel="Có bệnh lý cần thay đổi chế độ ăn"
              diem={0}
            />
          </View>
        )}
      </View>
    );
  };

  // ── RENDER FORM MNA-SF ────────────────────────────────────────
  const renderMNA = () => (
    <View>
      <Text style={s.formSectionTitle}>MNA-SF — Mini Nutritional Assessment (Người cao tuổi ≥65t)</Text>
      <Text style={s.formNote}>Tổng điểm 0-14. ≥12: bình thường · 8-11: nguy cơ · ≤7: suy dinh dưỡng.</Text>
      {MNA_CAU_HOI.map(q => (
        <View key={q.id} style={s.mnaQuestion}>
          <Text style={s.mnaQuestionText}><Text style={s.mnaBold}>({q.id})</Text> {q.noi_dung}</Text>
          <View style={s.mnaOptions}>
            {q.options.map(opt => (
              <TouchableOpacity
                key={opt.diem}
                onPress={() => setMna(p => ({ ...p, [q.id]: opt.diem }))}
                style={[s.mnaOpt, mna[q.id] === opt.diem && s.mnaOptSelected]}
              >
                <Text style={[s.mnaOptText, mna[q.id] === opt.diem && s.mnaOptTextSelected]}>
                  {opt.nhan} ({opt.diem}đ)
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}
    </View>
  );

  // ── RENDER FORM THAI KỲ ───────────────────────────────────────
  const renderThaiKy = () => {
    const bmiTruoc = thai.canTruoc && chieuCao_m ? tinhBMI(thai.canTruoc, chieuCao_m) : null;
    const bmiTruocPL = phanLoaiBMI(bmiTruoc);
    return (
      <View>
        <Text style={s.formSectionTitle}>Theo dõi tăng cân thai kỳ (IOM 2009)</Text>
        <Text style={s.formNote}>Nhập thông tin để kiểm tra tăng cân có phù hợp với tuần thai và BMI trước mang thai.</Text>

        <Text style={s.fieldLabel}>Cân nặng trước khi mang thai (kg)</Text>
        <TextInput
          style={s.input}
          value={thai.canTruoc}
          onChangeText={v => setThai(p => ({ ...p, canTruoc: v }))}
          keyboardType="decimal-pad"
          placeholder="VD: 55"
        />
        {bmiTruoc && bmiTruocPL && (
          <View style={[s.bmiTag, { backgroundColor: bmiTruocPL.mau + '20', borderColor: bmiTruocPL.mau }]}>
            <Text style={[s.bmiTagText, { color: bmiTruocPL.mau }]}>BMI trước thai: {bmiTruoc} — {bmiTruocPL.nhom}</Text>
          </View>
        )}

        <Text style={s.fieldLabel}>Cân nặng hiện tại (kg)</Text>
        <TextInput
          style={s.input}
          value={thai.canHienTai}
          onChangeText={v => setThai(p => ({ ...p, canHienTai: v }))}
          keyboardType="decimal-pad"
          placeholder="VD: 62"
        />

        <Text style={s.fieldLabel}>Tuần thai hiện tại</Text>
        <TextInput
          style={s.input}
          value={thai.tuanThai}
          onChangeText={v => setThai(p => ({ ...p, tuanThai: v }))}
          keyboardType="number-pad"
          placeholder="VD: 28"
        />

        <View style={s.infoBox}>
          <Text style={s.infoBoxText}>⚠️ Nhắc nhở: Tầm soát đái tháo đường thai kỳ (GDM) bắt buộc lúc 24-28 tuần. Bổ sung acid folic 400-800 mcg/ngày từ trước khi mang thai đến hết tam cá nguyệt đầu.</Text>
        </View>
      </View>
    );
  };

  // ── RENDER CHÍNH ─────────────────────────────────────────────
  return (
    <ScrollView style={s.container} contentContainerStyle={s.scroll}>
      {vuotQua24h && (
        <View style={s.jciWarning}>
          <Text style={s.jciWarningText}>
            ⏰ CẢNH BÁO JCI: Bệnh nhân đã nhập viện {gioNhapVien?.toFixed(1)} giờ — quá 24 giờ chưa có kết quả sàng lọc dinh dưỡng!
          </Text>
        </View>
      )}

      <Text style={s.pageTitle}>🔍 Sàng lọc & Đánh giá Dinh dưỡng</Text>
      <Text style={s.pageSubTitle}>Phân hệ 1 · Nutritional Screening & Assessment</Text>

      <View style={s.card}>
        <Text style={s.cardTitle}>Thông tin tiếp nhận bệnh nhân</Text>

        <View style={s.hisBox}>
          <Text style={s.hisTitle}>Tiếp nhận hành chánh từ HIS / QR CCCD</Text>
          <TextInput style={s.input} value={maTraCuuHIS} onChangeText={setMaTraCuuHIS} placeholder="Mã BN HIS để tra cứu nhanh" />
          <View style={s.row2Col}>
            <TouchableOpacity style={[s.syncBtn, dangDongBo && s.btnDisabled]} onPress={dongBoTuHIS} disabled={dangDongBo}>
              <Text style={s.syncBtnText}>{dangDongBo ? 'Đang đồng bộ...' : 'Đồng bộ HIS'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.qrBtn} onPress={xuLyQRCCCD}>
              <Text style={s.qrBtnText}>Nhận từ QR CCCD</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={[s.input, { minHeight: 56, textAlignVertical: 'top' }]}
            value={duLieuQR}
            onChangeText={setDuLieuQR}
            multiline
            placeholder="Dán chuỗi QR CCCD (JSON hoặc key=value|...)"
          />
        </View>

        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Mã bệnh nhân</Text>
            <TextInput style={s.input} value={bn.maBN} onChangeText={v => capNhatBN('maBN', v)} placeholder="BN-00001" />
          </View>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Họ và tên</Text>
            <TextInput style={s.input} value={bn.tenBN} onChangeText={v => capNhatBN('tenBN', v)} placeholder="Nguyễn Văn A" />
          </View>
        </View>

        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Ngày sinh</Text>
            <TextInput style={s.input} value={bn.ngaySinh} onChangeText={v => capNhatBN('ngaySinh', v)} placeholder="dd/mm/yyyy" />
          </View>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Tuổi</Text>
            <TextInput style={s.input} value={bn.tuoi} onChangeText={v => capNhatBN('tuoi', v)} keyboardType="number-pad" placeholder="45" />
          </View>
        </View>

        <Text style={s.fieldLabel}>Giới tính</Text>
        <View style={s.genderRow}>
          {['NAM', 'NỮ'].map(g => (
            <TouchableOpacity key={g} onPress={() => capNhatBN('gioiTinh', g)} style={[s.genderBtn, bn.gioiTinh === g && s.genderBtnActive]}>
              <Text style={[s.genderBtnText, bn.gioiTinh === g && s.genderBtnTextActive]}>{g}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Số CCCD</Text>
            <TextInput style={s.input} value={bn.soCCCD} onChangeText={v => capNhatBN('soCCCD', v.replace(/\D/g, ''))} keyboardType="number-pad" maxLength={12} placeholder="012345678901" />
          </View>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Số điện thoại</Text>
            <TextInput style={s.input} value={bn.soDienThoai} onChangeText={v => capNhatBN('soDienThoai', v)} keyboardType="phone-pad" placeholder="0912345678" />
          </View>
        </View>

        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Mã BHYT</Text>
            <TextInput style={s.input} value={bn.maBHYT} onChangeText={v => capNhatBN('maBHYT', v.toUpperCase().replace(/\s/g, ''))} maxLength={15} autoCapitalize="characters" placeholder="DN4152300001234" />
          </View>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Nơi KCB ban đầu</Text>
            <TextInput style={s.input} value={bn.noiKCBBanDau} onChangeText={v => capNhatBN('noiKCBBanDau', v)} placeholder="BV đăng ký BHYT" />
          </View>
        </View>

        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.fieldLabel}>BHYT từ ngày</Text>
            <TextInput style={s.input} value={bn.bhytTuNgay} onChangeText={v => capNhatBN('bhytTuNgay', v)} placeholder="01/01/2026" />
          </View>
          <View style={s.col}>
            <Text style={s.fieldLabel}>BHYT đến ngày</Text>
            <TextInput style={s.input} value={bn.bhytDenNgay} onChangeText={v => capNhatBN('bhytDenNgay', v)} placeholder="31/12/2026" />
          </View>
        </View>

        <Text style={s.fieldLabel}>Địa chỉ phường/xã</Text>
        <TextInput style={s.input} value={bn.diaChi_phuong} onChangeText={v => capNhatBN('diaChi_phuong', v)} placeholder="Phường/Xã" />

        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Quận/Huyện</Text>
            <TextInput style={s.input} value={bn.diaChi_huyen} onChangeText={v => capNhatBN('diaChi_huyen', v)} placeholder="Quận/Huyện" />
          </View>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Tỉnh/Thành</Text>
            <TextInput style={s.input} value={bn.diaChi_tinh} onChangeText={v => capNhatBN('diaChi_tinh', v)} placeholder="Tỉnh/Thành" />
          </View>
        </View>

        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Khoa/Phòng</Text>
            <TextInput style={s.input} value={bn.khoaPhong} onChangeText={v => capNhatBN('khoaPhong', v)} placeholder="Nội tổng quát" />
          </View>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Bác sĩ chỉ định</Text>
            <TextInput style={s.input} value={bn.bacSiChiDinh} onChangeText={v => capNhatBN('bacSiChiDinh', v)} placeholder="BS. Nguyễn Văn B" />
          </View>
        </View>

        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Lý do khám</Text>
            <TextInput style={s.input} value={bn.lyDoKham} onChangeText={v => capNhatBN('lyDoKham', v)} placeholder="Lý do khám / tiếp nhận" />
          </View>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Tiền sử dị ứng</Text>
            <TextInput style={s.input} value={bn.tienSuDiUng} onChangeText={v => capNhatBN('tienSuDiUng', v)} placeholder="Penicillin, hải sản..." />
          </View>
        </View>

        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Cân nặng (kg)</Text>
            <TextInput style={s.input} value={bn.canNang} onChangeText={v => capNhatBN('canNang', v)} keyboardType="decimal-pad" placeholder="65" />
          </View>
          <View style={s.col}>
            <Text style={s.fieldLabel}>Chiều cao (cm)</Text>
            <TextInput style={s.input} value={bn.chieuCao} onChangeText={v => capNhatBN('chieuCao', v)} keyboardType="decimal-pad" placeholder="165" />
          </View>
        </View>

        {bmi && phanLoaiBmiObj && (
          <View style={[s.bmiTag, { backgroundColor: phanLoaiBmiObj.mau + '20', borderColor: phanLoaiBmiObj.mau }]}>
            <Text style={[s.bmiTagText, { color: phanLoaiBmiObj.mau }]}>BMI: {bmi} kg/m² — {phanLoaiBmiObj.nhom}</Text>
          </View>
        )}

        <Text style={s.fieldLabel}>Thời gian nhập viện (để tính cảnh báo JCI 24h)</Text>
        <TextInput style={s.input} value={bn.thoiGianNhapVien} onChangeText={v => capNhatBN('thoiGianNhapVien', v)} placeholder="VD: 2026-03-30T08:00:00" />
        {gioNhapVien !== null && <Text style={s.infoText}>📊 Đã nhập viện: {gioNhapVien} giờ {gioNhapVien <= CANH_BAO_24H_JCI ? '✅ Còn trong 24h' : '⚠️ Quá 24h'}</Text>}
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Công cụ sàng lọc</Text>
        <View style={s.loaiGrid}>
          {LOAI_DOI_TUONG.map(l => (
            <TouchableOpacity key={l.id} onPress={() => { setLoai(l.id); setKetQua(null); }} style={[s.loaiBtn, loai === l.id && s.loaiBtnActive]}>
              <Text style={s.loaiIcon}>{l.icon}</Text>
              <Text style={[s.loaiTen, loai === l.id && s.loaiTenActive]}>{l.ten}</Text>
              <Text style={s.loaiCongCu}>{l.cong_cu}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {nhuCauSoBo && (
        <View style={s.card}>
          <Text style={s.cardTitle}>Nhu cầu dinh dưỡng sơ bộ theo BYT</Text>
          <Text style={s.planLine}>Tổng năng lượng: {nhuCauSoBo.tongNangLuong.min} - {nhuCauSoBo.tongNangLuong.max} kcal/ngày (mục tiêu {nhuCauSoBo.tongNangLuong.mucTieu} kcal).</Text>
          <Text style={s.planLine}>Phân bổ nhu cầu: Đạm {nhuCauSoBo.macro?.protein_range_g_per_kg?.[0]}-{nhuCauSoBo.macro?.protein_range_g_per_kg?.[1]} g/kg, Glucid {nhuCauSoBo.macro?.glucid_g?.min}-{nhuCauSoBo.macro?.glucid_g?.max} g, Lipid {nhuCauSoBo.macro?.lipid_g?.min}-{nhuCauSoBo.macro?.lipid_g?.max} g.</Text>
          <Text style={s.planLine}>Nhu cầu nước: khoảng {nhuCauSoBo.nuocMl} ml/ngày.</Text>
          <Text style={s.planLine}>Vi chất chính: Ca {nhuCauSoBo.viChat?.canxi_mg} mg, Fe {nhuCauSoBo.viChat?.sat_mg} mg, Zn {nhuCauSoBo.viChat?.kem_mg} mg, Vitamin D {nhuCauSoBo.viChat?.vitamin_d_IU} IU, Acid folic {nhuCauSoBo.viChat?.acid_folic_mcg} mcg.</Text>
        </View>
      )}

      <View style={s.card}>
        {loai === 'NGUOI_LON' && renderNRS2002()}
        {loai === 'NGUOI_CAO_TUOI' && renderMNA()}
        {loai === 'TRE_EM' && renderSangLocNhi()}
        {loai === 'PHU_NU_CO_THAI' && renderThaiKy()}
      </View>

      <TouchableOpacity style={s.btnTinh} onPress={tinhDiem}>
        <Text style={s.btnTinhText}>Tính điểm sàng lọc</Text>
      </TouchableOpacity>

      <KetQuaCard ketQua={ketQua} />

      {ketQua && (
        <TouchableOpacity style={[s.btnLuu, dangLuu && s.btnDisabled]} onPress={luuKetQua} disabled={dangLuu}>
          <Text style={s.btnLuuText}>{dangLuu ? 'Đang lưu...' : '💾 Lưu kết quả vào hồ sơ'}</Text>
        </TouchableOpacity>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ── STYLES ───────────────────────────────────────────────────────
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E7EEF5' },
  scroll: { padding: 16 },
  pageTitle: { fontFamily: FONT_CHU.chinh, fontSize: 22, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  pageSubTitle: { fontFamily: FONT_CHU.chinh, fontSize: 13, color: '#000000', marginBottom: 16 },

  jciWarning: { backgroundColor: '#FEF3C7', borderWidth: 1.5, borderColor: '#F59E0B', borderRadius: 12, padding: 12, marginBottom: 12 },
  jciWarningText: { fontFamily: FONT_CHU.chinh, fontSize: 14, fontWeight: '700', color: '#92400E' },

  card: { backgroundColor: 'rgba(255,255,255,0.58)', borderRadius: 20, padding: 13, marginBottom: 12, boxShadow: '0px 10px 28px rgba(148,163,184,0.18)', elevation: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.48)' },
  cardTitle: { fontFamily: FONT_CHU.chinh, fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 14 },

  row2Col: { flexDirection: 'row', gap: 10, marginBottom: 2 },
  col: { flex: 1 },
  fieldLabel: { fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '600', color: '#374151', marginBottom: 4, marginTop: 8 },
  input: { fontFamily: FONT_CHU.chinh, backgroundColor: 'rgba(255,255,255,0.62)', borderWidth: 1, borderColor: 'rgba(148,163,184,0.28)', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 8, fontSize: 13, color: '#0F172A' },
  infoText: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginTop: 4 },

  hisBox: { borderWidth: 1, borderColor: 'rgba(125,211,252,0.52)', backgroundColor: 'rgba(239,246,255,0.62)', borderRadius: 16, padding: 10, marginBottom: 8 },
  hisTitle: { fontFamily: FONT_CHU.chinh, fontSize: 13, fontWeight: '700', color: '#1E3A8A', marginBottom: 8 },
  syncBtn: { flex: 1, backgroundColor: '#1D4ED8', borderRadius: 14, paddingVertical: 9, alignItems: 'center', marginTop: 10 },
  syncBtnText: { fontFamily: FONT_CHU.chinh, color: '#FFF', fontWeight: '700' },
  qrBtn: { flex: 1, backgroundColor: '#0F766E', borderRadius: 14, paddingVertical: 9, alignItems: 'center', marginTop: 10 },
  qrBtnText: { fontFamily: FONT_CHU.chinh, color: '#FFF', fontWeight: '700' },

  genderRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  genderBtn: { flex: 1, paddingVertical: 9, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(148,163,184,0.28)', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.44)' },
  genderBtnActive: { backgroundColor: MAU_SAC.chinh, borderColor: MAU_SAC.chinh },
  genderBtnText: { fontFamily: FONT_CHU.chinh, fontSize: 14, color: '#000000', fontWeight: '600' },
  genderBtnTextActive: { color: '#FFF' },

  bmiTag: { marginTop: 10, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  bmiTagText: { fontFamily: FONT_CHU.chinh, fontSize: 13, fontWeight: '700' },

  loaiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  loaiBtn: { width: '47%', padding: 12, borderRadius: 18, borderWidth: 1.2, borderColor: 'rgba(148,163,184,0.24)', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.46)' },
  loaiBtnActive: { borderColor: MAU_SAC.chinh, backgroundColor: 'rgba(14,165,233,0.1)' },
  loaiIcon: { fontSize: 24, marginBottom: 4 },
  loaiTen: { fontFamily: FONT_CHU.chinh, fontSize: 13, fontWeight: '600', color: '#000000', textAlign: 'center' },
  loaiTenActive: { color: MAU_SAC.chinh },
  loaiCongCu: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000', marginTop: 2, textAlign: 'center' },

  formSectionTitle: { fontFamily: FONT_CHU.chinh, fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 6 },
  formNote: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginBottom: 14, lineHeight: 18 },
  subTitle: { fontFamily: FONT_CHU.chinh, fontSize: 14, fontWeight: '700', color: '#000000', marginBottom: 8 },

  radioRow: { flexDirection: 'row', alignItems: 'flex-start', padding: 11, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(148,163,184,0.24)', marginBottom: 8, backgroundColor: 'rgba(255,255,255,0.46)' },
  radioRowSelected: { borderColor: MAU_SAC.chinh, backgroundColor: 'rgba(14,165,233,0.08)' },
  radioDot: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#CBD5E1', marginRight: 10, marginTop: 2 },
  radioDotSelected: { borderColor: MAU_SAC.chinh, backgroundColor: MAU_SAC.chinh },
  radioText: { flex: 1 },
  radioLabel: { fontFamily: FONT_CHU.chinh, fontSize: 14, fontWeight: '600', color: '#000000' },
  radioLabelSelected: { color: MAU_SAC.chinh },
  radioSub: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginTop: 3, lineHeight: 17 },

  yesNoWrap: { borderWidth: 1, borderColor: 'rgba(148,163,184,0.24)', borderRadius: 16, padding: 11, marginBottom: 10, backgroundColor: 'rgba(255,255,255,0.46)' },
  yesNoQuestion: { marginBottom: 10 },
  yesNoLabel: { fontFamily: FONT_CHU.chinh, fontSize: 14, fontWeight: '700', color: '#1E293B' },
  yesNoSub: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginTop: 4, lineHeight: 17 },
  yesNoDiem: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginTop: 4, fontStyle: 'italic' },
  yesNoButtons: { flexDirection: 'row', gap: 10 },
  yesNoBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, borderWidth: 1.5, borderColor: '#CBD5E1', alignItems: 'center' },
  yesNoBtnYes: { backgroundColor: '#DCFCE7', borderColor: '#16A34A' },
  yesNoBtnNo: { backgroundColor: '#FEE2E2', borderColor: '#DC2626' },
  yesNoBtnText: { fontFamily: FONT_CHU.chinh, fontSize: 14, fontWeight: '600', color: '#000000' },
  yesNoBtnTextActive: { color: '#1E293B' },

  mnaQuestion: { marginBottom: 14 },
  mnaQuestionText: { fontFamily: FONT_CHU.chinh, fontSize: 13, color: '#000000', marginBottom: 8, lineHeight: 19 },
  mnaBold: { fontWeight: '700', color: MAU_SAC.chinh },
  mnaOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mnaOpt: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1.2, borderColor: 'rgba(148,163,184,0.28)', backgroundColor: 'rgba(255,255,255,0.48)' },
  mnaOptSelected: { borderColor: MAU_SAC.chinh, backgroundColor: 'rgba(14,165,233,0.08)' },
  mnaOptText: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000' },
  mnaOptTextSelected: { color: MAU_SAC.chinh, fontWeight: '700' },

  infoBox: { backgroundColor: '#FFFBEB', borderLeftWidth: 3, borderLeftColor: '#F59E0B', borderRadius: 8, padding: 12, marginTop: 10 },
  infoBoxText: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#92400E', lineHeight: 18 },

  btnTinh: { backgroundColor: '#0F766E', borderRadius: 16, paddingVertical: 12, alignItems: 'center', marginBottom: 14, boxShadow: '0px 10px 20px rgba(15,118,110,0.18)', elevation: 3 },
  btnTinhText: { fontFamily: FONT_CHU.chinh, fontSize: 16, fontWeight: '700', color: '#FFF' },

  ketQuaCard: { backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: 20, padding: 16, borderLeftWidth: 5, marginBottom: 12, boxShadow: '0px 10px 28px rgba(148,163,184,0.18)', elevation: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.48)' },
  ketQuaTitle: { fontFamily: FONT_CHU.chinh, fontSize: 13, color: '#000000', marginBottom: 8 },
  ketQuaBadge: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginBottom: 10 },
  ketQuaBadgeText: { fontFamily: FONT_CHU.chinh, fontSize: 15, fontWeight: '700', color: '#FFF' },
  ketQuaDiem: { fontFamily: FONT_CHU.chinh, fontSize: 14, color: '#000000', marginBottom: 8 },
  ketQuaDiemNum: { fontWeight: '700', fontSize: 18 },
  ketQuaAction: { fontFamily: FONT_CHU.chinh, fontSize: 13, color: '#000000', lineHeight: 20, marginTop: 4 },
  ketQuaRisk: { color: '#0F172A', fontWeight: '700' },
  ketQuaFollow: { color: '#1D4ED8' },
  planLine: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginBottom: 6, lineHeight: 18 },

  btnLuu: { backgroundColor: '#0F172A', borderRadius: 16, paddingVertical: 12, alignItems: 'center', marginBottom: 10 },
  btnLuuText: { fontFamily: FONT_CHU.chinh, fontSize: 15, fontWeight: '700', color: '#FFF' },
  btnDisabled: { opacity: 0.5 },

  // ── NHI KHOA DD-04 ──────────────────────────────────────────
  nhiTypeRow: { flexDirection: 'row', gap: 10, marginBottom: 4, marginTop: 4 },
  nhiTypeBtn: { flex: 1, paddingVertical: 10, borderRadius: 14, borderWidth: 1.2, borderColor: 'rgba(148,163,184,0.28)', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.48)' },
  nhiTypeBtnActive: { backgroundColor: 'rgba(14,165,233,0.08)', borderColor: MAU_SAC.chinh },
  nhiTypeBtnText: { fontFamily: FONT_CHU.chinh, fontSize: 14, fontWeight: '600', color: '#000000' },
  nhiTypeBtnTextActive: { color: MAU_SAC.chinh },

  nhiZBlock: { marginBottom: 14 },
  nhiZLabel: { fontFamily: FONT_CHU.chinh, fontSize: 13, fontWeight: '700', color: '#000000', marginBottom: 8 },
  nhiZRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  nhiZBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14, borderWidth: 1.2, borderColor: 'rgba(148,163,184,0.28)', backgroundColor: 'rgba(255,255,255,0.48)', minWidth: '45%', flex: 1 },
  nhiZBtnText: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginBottom: 2 },
  nhiZBtnSub: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000' },
});

