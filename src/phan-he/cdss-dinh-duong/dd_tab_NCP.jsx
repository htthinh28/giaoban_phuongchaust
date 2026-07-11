import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { FONT_CHU, MAU_SAC } from '../../cau-hinh/hang-so-he-thong';
import {
  CHE_DO_AN_BENH_LY,
  CHE_DO_AN_TON_GIAO_SO_THICH,
  DANG_CHE_BIEN,
  HE_SO_HOAT_DONG,
  ICD10_DINH_DUONG_GOI_Y,
  TAC_NHAN_DI_UNG,
} from './dd_hang_so';
import {
  giaiMaQRCCCD,
  layGhiChuBacSiTheoBN,
  layThongTinTiepNhanHIS,
  luuChiDinhNCP,
  luuGhiChuBacSi,
  luuYeuCauHoiChan,
} from './dd_api';
import {
  calcTuoiTuNgaySinh,
  calcTuoiThang,
  formatRange,
  formatGioiTinh,
  goiYCheDoAn,
  kiemTraTuongTacThuocAn,
  tinhBMI,
  tinhBMR,
  tinhMacroTheoTyLe,
  tinhNhuCauDinhDuongTongHop,
  tinhNLKhuyenNghi,
  tinhTDEE,
} from './dd_tien_ich';

// ── Helpers kiểm tra dữ liệu tiếp nhận (chuẩn BYT/JCI) ──────────
const validCCCD = (s) => /^(\d{9}|\d{12})$/.test((s || '').replace(/\s/g, ''));
const validBHYT = (s) => (s || '').replace(/\s/g, '').length === 15;

const BN_MAC_DINH_LOCAL = {
  maBN: '', tenBN: '', ngaySinh: '', gioiTinh: 'NAM',
  soCCCD: '', soDienThoai: '',
  diaChi_phuong: '', diaChi_huyen: '', diaChi_tinh: '',
  tenNguoiThan: '', quanHe: '', sdtNguoiThan: '', cccdNguoiThan: '',
  maBHYT: '', bhytTuNgay: '', bhytDenNgay: '',
  noiKCBBanDau: '', giayChuyen: '',
  lyDoKham: '', tienSuDiUng: '',
  tienSuBenhCaNhan: '', tienSuBenhGiaDinh: '',
  mach: '', nhietDo: '', huyetAp: '', nhipTho: '', spO2: '',
  canNang: '', chieuCao: '',
  icd10: '', khoaPhong: '', bacSiChiDinh: '', tuoi: '',
  maCheDoAn: '', maCheDoNoiBo: '', tenCheDoAn: '',
};
function BadgeToggle({ active, onPress, label, color = '#64748B' }) {
  return (
    <TouchableOpacity
      style={[st.badgeToggle, active && { borderColor: color, backgroundColor: `${color}20` }]}
      onPress={onPress}
    >
      <Text style={[st.badgeToggleText, active && { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

function showMsg(title, msg) {
  if (Platform.OS === 'web') {
    globalThis.alert(`${title}\n${msg}`);
    return;
  }
  Alert.alert(title, msg);
}

export default function DdTabNCP({ benhNhan: bnProp, setBenhNhan: setBnProp } = {}) {
  const [bnLocal, setBnLocal] = useState(BN_MAC_DINH_LOCAL);
  const bn = bnProp || bnLocal;
  const setBn = setBnProp || setBnLocal;
  const [canNangTinhToan, setCanNangTinhToan] = useState('');

  const [maCdaChon, setMaCdaChon] = useState(null);
  const [dangCheBien, setDangCheBien] = useState('COM');
  const [cheDoTonGiao, setCheDoTonGiao] = useState([]);
  const [diUng, setDiUng] = useState([]);
  const [heSoHoatDong, setHeSoHoatDong] = useState(1.2);
  const [soBeHoatDongId, setSoBeHoatDongId] = useState('NGHI_NGI');

  const [thuocText, setThuocText] = useState('');
  const [danhSachTuongTac, setDanhSachTuongTac] = useState([]);

  const [ghiChuChiDinh, setGhiChuChiDinh] = useState('');
  const [lichSuGhiChu, setLichSuGhiChu] = useState([]);
  const [lyDoHoiChan, setLyDoHoiChan] = useState('');
  const [dangGửiHoiChan, setDangGửiHoiChan] = useState(false);
  const [dangLuu, setDangLuu] = useState(false);
  const [hienTiepNhanChiTiet, setHienTiepNhanChiTiet] = useState(false);
  const [maTraCuuHIS, setMaTraCuuHIS] = useState('');
  const [duLieuQR, setDuLieuQR] = useState('');
  const [dangDongBo, setDangDongBo] = useState(false);

  const loaiTiepNhanHienTai = useMemo(() => {
    if (bn.loaiTiepNhan) return bn.loaiTiepNhan;
    return bn.thoiGianNhapVien ? 'NOI_TRU' : 'NGOAI_TRU';
  }, [bn.loaiTiepNhan, bn.thoiGianNhapVien]);

  const autosaveTimer = useRef(null);

  const capNhatBN = (key, val) => setBn((p) => ({ ...p, [key]: val }));
  const capNhatBNHangLoat = (patch) => setBn((p) => ({ ...p, ...patch }));

  // ── Dẫn xuất tuổi từ ngày sinh; fallback về bn.tuoi nếu nhập thủ công ──
  const tuoiHienTai = useMemo(() => {
    const t = calcTuoiTuNgaySinh(bn.ngaySinh);
    if (t !== null) return t;
    return bn.tuoi ? parseInt(bn.tuoi, 10) : null;
  }, [bn.ngaySinh, bn.tuoi]);

  const tuoiThang = useMemo(() => calcTuoiThang(bn.ngaySinh), [bn.ngaySinh]);
  // Yêu cầu người giám hộ nếu < 72 tháng tuổi (Điều 4 TT 18/2020/TT-BYT)
  const canHoGiam = tuoiThang !== null && tuoiThang < 72;
  const cccdHopLe = bn.soCCCD ? validCCCD(bn.soCCCD) : null;
  const bhytHopLe = bn.maBHYT ? validBHYT(bn.maBHYT) : null;
  const bhytChuaHetHan = useMemo(() => {
    if (!bn.bhytDenNgay) return null;
    const p = bn.bhytDenNgay.split('/');
    if (p.length < 3) return null;
    const [d, m, y] = p.map(Number);
    if (!y) return null;
    return new Date(y, (m || 1) - 1, d || 1) >= new Date();
  }, [bn.bhytDenNgay]);

  useEffect(() => {
    setCanNangTinhToan(bn.canNang || '');
  }, [bn.canNang]);

  useEffect(() => {
    const run = async () => {
      if (!bn.maBN) {
        setLichSuGhiChu([]);
        return;
      }
      try {
        const ds = await layGhiChuBacSiTheoBN(bn.maBN);
        setLichSuGhiChu(ds);
        if (!ghiChuChiDinh && ds[0]?.noiDung) {
          setGhiChuChiDinh(ds[0].noiDung);
        }
      } catch {
        // no-op
      }
    };
    run();
  }, [bn.maBN, ghiChuChiDinh]);

  useEffect(() => {
    if (!bn.maBN || !ghiChuChiDinh.trim()) return () => {};
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(async () => {
      try {
        await luuGhiChuBacSi({
          id: `${bn.maBN}_DRAFT`,
          maBN: bn.maBN,
          bacSi: bn.bacSiChiDinh || 'Chưa xác định',
          noiDung: ghiChuChiDinh,
          thoiGian: new Date().toISOString(),
          loai: 'DRAFT',
        });
      } catch {
        // no-op
      }
    }, 1200);
    return () => clearTimeout(autosaveTimer.current);
  }, [ghiChuChiDinh, bn.maBN, bn.bacSiChiDinh]);

  const chieuCao_m = bn.chieuCao ? parseFloat(bn.chieuCao) / 100 : null;
  const coDinhDanhIPSG = useMemo(() => {
    const coHoTen = !!(bn.tenBN || '').trim();
    const coMaBN = !!(bn.maBN || '').trim();
    const coNgaySinh = !!(bn.ngaySinh || '').trim();
    const coCCCD = validCCCD(bn.soCCCD || '');
    return (coMaBN && coHoTen) || (coHoTen && (coNgaySinh || coCCCD));
  }, [bn.maBN, bn.tenBN, bn.ngaySinh, bn.soCCCD]);
  const bmi = tinhBMI(bn.canNang, chieuCao_m);
  const bmr = tinhBMR({
    gioiTinh: bn.gioiTinh,
    canNang_kg: canNangTinhToan,
    chieuCao_cm: bn.chieuCao,
    tuoi_nam: tuoiHienTai ?? bn.tuoi,
  });
  const tdee = tinhTDEE(bmr, heSoHoatDong);
  const cdaHienTai = useMemo(() => CHE_DO_AN_BENH_LY.find((c) => c.ma === maCdaChon), [maCdaChon]);
  const nlKhuyenNghi = maCdaChon ? tinhNLKhuyenNghi(canNangTinhToan, maCdaChon) : null;
  const goiYCDA = goiYCheDoAn(bn.icd10);

  useEffect(() => {
    if (!maCdaChon) return;
    setBn((p) => ({
      ...p,
      maCheDoAn: cdaHienTai?.ma_byt || maCdaChon,
      maCheDoNoiBo: maCdaChon,
      tenCheDoAn: cdaHienTai?.ten || p.tenCheDoAn || '',
    }));
  }, [maCdaChon, cdaHienTai, setBn]);

  const mucKcalMucTieu = useMemo(() => {
    if (nlKhuyenNghi) return Math.round((nlKhuyenNghi.min + nlKhuyenNghi.max) / 2);
    return tdee || null;
  }, [nlKhuyenNghi, tdee]);

  const macro = useMemo(() => {
    if (!cdaHienTai || !mucKcalMucTieu) return null;
    return tinhMacroTheoTyLe(mucKcalMucTieu, cdaHienTai);
  }, [cdaHienTai, mucKcalMucTieu]);
  const nhuCauTongHop = useMemo(() => tinhNhuCauDinhDuongTongHop({
    canNang: canNangTinhToan || bn.canNang,
    chieuCao: bn.chieuCao,
    tuoi: tuoiHienTai ?? bn.tuoi,
    gioiTinh: bn.gioiTinh,
    loaiDoiTuong: canHoGiam ? 'TRE_EM' : (tuoiHienTai >= 65 ? 'NGUOI_CAO_TUOI' : 'NGUOI_LON'),
    heSoHoatDong,
    maCheDoAn: maCdaChon,
  }), [canNangTinhToan, bn.canNang, bn.chieuCao, tuoiHienTai, bn.tuoi, bn.gioiTinh, canHoGiam, heSoHoatDong, maCdaChon]);

  const toggleArray = (arr, value) => (arr.includes(value) ? arr.filter((x) => x !== value) : [...arr, value]);

  const dongBoTuHIS = async () => {
    const maBNLookup = (maTraCuuHIS || bn.maBN || '').trim();
    const soCCCDLookup = (bn.soCCCD || '').trim();
    if (!maBNLookup && !soCCCDLookup) {
      showMsg('Thiếu thông tin', 'Vui lòng nhập mã BN hoặc CCCD để tra cứu HIS.');
      return;
    }
    setDangDongBo(true);
    try {
      const duLieu = await layThongTinTiepNhanHIS({ maBN: maBNLookup, soCCCD: soCCCDLookup });
      if (!duLieu) {
        showMsg('Không tìm thấy', 'Không có dữ liệu tiếp nhận phù hợp trên HIS.');
        return;
      }
      capNhatBNHangLoat({ ...duLieu, tenBN: (duLieu.tenBN || '').toUpperCase() });
      if (duLieu.maBN) setMaTraCuuHIS(duLieu.maBN);
      showMsg('Đồng bộ thành công', 'Đã nạp thông tin định danh từ HIS.');
    } catch {
      showMsg('Lỗi', 'Không thể đồng bộ HIS. Vui lòng thử lại.');
    } finally {
      setDangDongBo(false);
    }
  };

  const xuLyQRCCCD = () => {
    const duLieu = giaiMaQRCCCD(duLieuQR);
    if (!duLieu) {
      showMsg('QR không hợp lệ', 'Không đọc được dữ liệu từ QR CCCD.');
      return;
    }
    capNhatBNHangLoat({ ...duLieu, tenBN: (duLieu.tenBN || bn.tenBN || '').toUpperCase() });
    showMsg('Đã nhận QR', 'Đã nạp định danh từ QR CCCD, vui lòng đồng bộ HIS để hoàn thiện hồ sơ.');
  };

  const kiemTraTuongTac = () => {
    const dsThuoc = thuocText
      .split(/[,;\n]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    if (dsThuoc.length === 0) {
      showMsg('Chưa nhập thuốc', 'Vui lòng nhập ít nhất 1 tên thuốc.');
      return;
    }
    const canhBao = kiemTraTuongTacThuocAn(dsThuoc);
    setDanhSachTuongTac(canhBao);
    if (canhBao.length === 0) {
      showMsg('Kết quả', 'Chưa phát hiện tương tác nguy hiểm trong danh sách vừa nhập.');
    }
  };

  const luuNhatKyGhiChu = async () => {
    if (!bn.maBN || !ghiChuChiDinh.trim()) {
      showMsg('Thiếu dữ liệu', 'Cần nhập mã BN và nội dung ghi chú.');
      return;
    }
    try {
      await luuGhiChuBacSi({
        maBN: bn.maBN,
        bacSi: bn.bacSiChiDinh || 'Chưa xác định',
        noiDung: ghiChuChiDinh,
        thoiGian: new Date().toISOString(),
        loai: 'LOG',
      });
      const ds = await layGhiChuBacSiTheoBN(bn.maBN);
      setLichSuGhiChu(ds);
      showMsg('Đã lưu', 'Đã thêm vào nhật ký ghi chú bác sĩ.');
    } catch {
      showMsg('Lỗi', 'Không thể lưu nhật ký ghi chú.');
    }
  };

  const luuChiDinh = async () => {
    if (!maCdaChon) {
      showMsg('Chưa chọn chế độ ăn', 'Vui lòng chọn mã chế độ ăn trước khi lưu.');
      return;
    }
    if (!coDinhDanhIPSG) {
      showMsg('Thiếu định danh IPSG', 'Cần tối thiểu 2 định danh người bệnh: Mã BN + Họ tên hoặc Họ tên + Ngày sinh/CCCD.');
      return;
    }
    setDangLuu(true);
    try {
      await luuChiDinhNCP({
        maBN: bn.maBN,
        tenBN: bn.tenBN,
        tuoi: tuoiHienTai ?? bn.tuoi,
        gioiTinh: bn.gioiTinh,
        gioiTinhHienThi: formatGioiTinh(bn.gioiTinh),
        icd10: bn.icd10,
        khoaPhong: bn.khoaPhong,
        bacSiChiDinh: bn.bacSiChiDinh,
        canNang: bn.canNang,
        canNangTinhToan,
        chieuCao: bn.chieuCao,
        bmi,
        maCheDoAn: cdaHienTai?.ma_byt || maCdaChon,
        maCheDoNoiBo: maCdaChon,
        tenCheDoAn: cdaHienTai?.ten,
        dangCheBien,
        cheDoTonGiao,
        diUng,
        bmr,
        tdee,
        nlKhuyenNghi,
        macro,
        tongNhuCauNangLuong: nhuCauTongHop?.tongNangLuong || null,
        nhuCauNuocMl: nhuCauTongHop?.nuocMl || null,
        nhuCauViChat: nhuCauTongHop?.viChat || null,
        phanBoBuaAn: nhuCauTongHop?.phanBoBua || [],
        keHoachCanThiepChiTiet: nhuCauTongHop?.keHoachCanThiep || [],
        ghiChuChiDinh,
        nguyenTacBep: cdaHienTai?.nguyen_tac_bep || '',
        monNenAn: cdaHienTai?.nen_an || [],
        monHanChe: cdaHienTai?.han_che || [],
        thoiGianChiDinh: new Date().toISOString(),
        // Thông tin hành chính mở rộng
        ngaySinh: bn.ngaySinh,
        thoiGianNhapVien: bn.thoiGianNhapVien || '',
        loaiTiepNhan: loaiTiepNhanHienTai,
        soCCCD: bn.soCCCD,
        soDienThoai: bn.soDienThoai,
        diaChi: [bn.diaChi_phuong, bn.diaChi_huyen, bn.diaChi_tinh].filter(Boolean).join(', '),
        // BHYT
        maBHYT: bn.maBHYT,
        bhytTuNgay: bn.bhytTuNgay,
        bhytDenNgay: bn.bhytDenNgay,
        noiKCBBanDau: bn.noiKCBBanDau,
        // Chuyên môn ban đầu
        lyDoKham: bn.lyDoKham,
        tienSuDiUng: bn.tienSuDiUng,
        tienSuBenhCaNhan: bn.tienSuBenhCaNhan,
        // Người giám hộ (bắt buộc nếu < 72 tháng)
        nguoiGiamHo: canHoGiam ? {
          ten: bn.tenNguoiThan, quanHe: bn.quanHe,
          sdt: bn.sdtNguoiThan, cccd: bn.cccdNguoiThan,
        } : null,
        // Sinh tồn
        vitals: { mach: bn.mach, nhietDo: bn.nhietDo, huyetAp: bn.huyetAp, nhipTho: bn.nhipTho, spO2: bn.spO2 },
      });
      showMsg('Thành công', `Đã lưu chỉ định ${cdaHienTai?.ma_byt || maCdaChon} cho BN ${bn.tenBN || bn.maBN}.`);
    } catch {
      showMsg('Lỗi', 'Không thể lưu chỉ định. Vui lòng thử lại.');
    } finally {
      setDangLuu(false);
    }
  };

  const guiHoiChan = async () => {
    if (!coDinhDanhIPSG) {
      showMsg('Thiếu định danh IPSG', 'Cần tối thiểu 2 định danh người bệnh trước khi gửi hội chẩn.');
      return;
    }
    const ok =
      Platform.OS === 'web'
        ? globalThis.confirm(`Gửi hội chẩn dinh dưỡng cho BN ${bn.tenBN || bn.maBN}?`)
        : await new Promise((res) =>
            Alert.alert('Xác nhận', 'Gửi yêu cầu hội chẩn?', [
              { text: 'Hủy', onPress: () => res(false) },
              { text: 'Gửi', onPress: () => res(true) },
            ]),
          );
    if (!ok) return;

    setDangGửiHoiChan(true);
    try {
      await luuYeuCauHoiChan({
        maBN: bn.maBN,
        tenBN: bn.tenBN,
        khoaPhong: bn.khoaPhong,
        bacSiYeuCau: bn.bacSiChiDinh,
        lyDo: lyDoHoiChan || 'Cần hội chẩn dinh dưỡng chuyên sâu',
        maCheDoAn: cdaHienTai?.ma_byt || maCdaChon,
        icd10: bn.icd10,
        trangThai: 'CHO_XU_LY',
        thoiGian: new Date().toISOString(),
      });
      showMsg('Đã gửi', 'Yêu cầu hội chẩn đã được ghi nhận.');
    } catch {
      showMsg('Lỗi', 'Không gửi được yêu cầu hội chẩn.');
    } finally {
      setDangGửiHoiChan(false);
    }
  };

  const inPhieuTuVan = () => {
    if (Platform.OS !== 'web') {
      showMsg('Thông báo', 'Tính năng in nhanh hiện hỗ trợ web.');
      return;
    }
    globalThis.print();
  };

  return (
    <ScrollView style={st.container} contentContainerStyle={st.scroll}>
      <Text style={st.pageTitle}>Chỉ định & can thiệp dinh dưỡng</Text>
      <Text style={st.pageSubTitle}>NCP + mã BYT + lưu ý nhà bếp + tự lưu lời dặn bác sĩ</Text>

      <View style={st.card}>
        <Text style={st.cardTitle}>Xác định người bệnh (JCI IPSG)</Text>
        <Text style={st.tipItem}>Yêu cầu tối thiểu 2 định danh: Mã BN + Họ tên hoặc Họ tên + Ngày sinh/CCCD.</Text>
        <Text style={st.label}>Mã BN (HIS)</Text>
        <TextInput style={st.input} value={bn.maBN} onChangeText={(v) => capNhatBN('maBN', v)} placeholder="BN-00001" />
        <Text style={st.label}>Họ và tên đầy đủ</Text>
        <TextInput style={st.input} value={bn.tenBN} onChangeText={(v) => capNhatBN('tenBN', v.toUpperCase())} placeholder="NGUYỄN VĂN A" autoCapitalize="characters" />
        <View style={st.row2Col}>
          <View style={st.col}>
            <Text style={st.label}>Ngày sinh</Text>
            <TextInput style={st.input} value={bn.ngaySinh} onChangeText={(v) => capNhatBN('ngaySinh', v)} placeholder="15/03/1985" keyboardType="numbers-and-punctuation" />
          </View>
          <View style={st.col}>
            <Text style={st.label}>CCCD</Text>
            <TextInput style={st.input} value={bn.soCCCD} onChangeText={(v) => capNhatBN('soCCCD', v.replace(/\D/g, ''))} keyboardType="number-pad" maxLength={12} placeholder="012345678901" />
          </View>
        </View>
        <Text style={[st.tipItem, { color: coDinhDanhIPSG ? '#166534' : '#991B1B' }]}>
          {coDinhDanhIPSG ? '✓ Đủ định danh IPSG để thao tác tab tiếp theo.' : '⚠ Chưa đủ 2 định danh IPSG.'}
        </Text>
        <Text style={st.label}>Tra cứu HIS</Text>
        <TextInput style={st.input} value={maTraCuuHIS} onChangeText={setMaTraCuuHIS} placeholder="Nhập mã BN HIS" />
        <View style={st.row2Col}>
          <TouchableOpacity style={[st.secondaryBtn, dangDongBo && st.disabled]} onPress={dongBoTuHIS} disabled={dangDongBo}>
            <Text style={st.secondaryBtnText}>{dangDongBo ? 'Đang đồng bộ...' : 'Đồng bộ HIS'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={st.secondaryBtn} onPress={xuLyQRCCCD}>
            <Text style={st.secondaryBtnText}>Nhận QR CCCD</Text>
          </TouchableOpacity>
        </View>
        <TextInput
          style={[st.input, { minHeight: 56, textAlignVertical: 'top', marginTop: 8 }]}
          value={duLieuQR}
          onChangeText={setDuLieuQR}
          multiline
          placeholder="Dán dữ liệu QR CCCD (JSON hoặc key=value|...)"
        />
        <TouchableOpacity style={st.secondaryBtn} onPress={() => setHienTiepNhanChiTiet((p) => !p)}>
          <Text style={st.secondaryBtnText}>{hienTiepNhanChiTiet ? 'Ẩn thông tin hành chánh chi tiết' : 'Mở thông tin hành chánh chi tiết (khi cần)'}</Text>
        </TouchableOpacity>
      </View>

      {hienTiepNhanChiTiet && (
        <View style={st.detailSectionWrap}>
      <View style={st.card}>
        <View style={st.cardHeaderRow}>
          <Text style={st.cardTitle}>A — Thông tin hành chính</Text>
          <TouchableOpacity style={st.qrBtn} onPress={() => showMsg('Quét QR / HIS', 'Kết nối HIS: Quét CCCD gắn chip hoặc thẻ BHYT để tự động nhập liệu (giảm 99% lỗi sai chính tả). Liên hệ bộ phận CNTT để tích hợp API tiếp nhận.')}>
            <Text style={st.qrBtnText}>📷 Quét QR/CCCD</Text>
          </TouchableOpacity>
        </View>
        <View style={st.row2Col}>
          <View style={st.col}>
            <Text style={st.label}>Mã BN (HIS) <Text style={st.required}>*</Text></Text>
            <TextInput style={st.input} value={bn.maBN} onChangeText={(v) => capNhatBN('maBN', v)} placeholder="BN-00001" />
          </View>
          <View style={st.col}>
            <Text style={st.label}>Khoa/Phòng</Text>
            <TextInput style={st.input} value={bn.khoaPhong} onChangeText={(v) => capNhatBN('khoaPhong', v)} />
          </View>
        </View>
        <Text style={st.label}>Họ và tên đầy đủ (viết hoa) <Text style={st.required}>*</Text></Text>
        <TextInput
          style={st.input}
          value={bn.tenBN}
          onChangeText={(v) => capNhatBN('tenBN', v.toUpperCase())}
          placeholder="NGUYỄN VĂN A"
          autoCapitalize="characters"
        />
        <View style={st.row2Col}>
          <View style={st.col}>
            <Text style={st.label}>Ngày sinh (dd/mm/yyyy) <Text style={st.required}>*</Text></Text>
            <TextInput style={st.input} value={bn.ngaySinh} onChangeText={(v) => capNhatBN('ngaySinh', v)} placeholder="15/03/1985" keyboardType="numbers-and-punctuation" />
          </View>
          <View style={st.col}>
            <Text style={st.label}>Tuổi (tự tính)</Text>
            <View style={st.valueBox}>
              <Text style={st.valueText}>{tuoiHienTai !== null ? `${tuoiHienTai} tuổi` : '—'}</Text>
            </View>
          </View>
        </View>
        <Text style={st.label}>Giới tính <Text style={st.required}>*</Text></Text>
        <View style={st.genderRow}>
          {['NAM', 'NỮ'].map((g) => (
            <TouchableOpacity key={g} onPress={() => capNhatBN('gioiTinh', g)} style={[st.genderBtn, bn.gioiTinh === g && st.genderActive]}>
              <Text style={[st.genderText, bn.gioiTinh === g && st.genderTextActive]}>{g}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={st.label}>Số CCCD / CMND (VNeID) <Text style={st.required}>*</Text></Text>
        <View style={st.inputValidRow}>
          <TextInput
            style={[st.input, st.inputFlex, bn.soCCCD ? (cccdHopLe ? st.inputOk : st.inputErr) : null]}
            value={bn.soCCCD}
            onChangeText={(v) => capNhatBN('soCCCD', v.replace(/\D/g, ''))}
            placeholder="9 hoặc 12 chữ số"
            keyboardType="number-pad"
            maxLength={12}
          />
          {bn.soCCCD ? (
            <Text style={[st.validBadge, cccdHopLe ? st.validOk : st.validErr]}>
              {cccdHopLe ? '✓ Hợp lệ' : '✗ Sai'}
            </Text>
          ) : null}
        </View>
        {bn.soCCCD && !cccdHopLe ? (
          <Text style={st.errText}>⚠ CCCD sai định dạng → Đơn thuốc điện tử không thể đẩy lên hệ thống Quốc gia</Text>
        ) : null}
        <Text style={st.label}>Số điện thoại liên lạc <Text style={st.required}>*</Text></Text>
        <TextInput style={st.input} value={bn.soDienThoai} onChangeText={(v) => capNhatBN('soDienThoai', v)} placeholder="0912345678" keyboardType="phone-pad" />
        <Text style={st.label}>Địa chỉ — Phường/Xã</Text>
        <TextInput style={st.input} value={bn.diaChi_phuong} onChangeText={(v) => capNhatBN('diaChi_phuong', v)} placeholder="Phường Bến Nghé" />
        <View style={st.row2Col}>
          <View style={st.col}>
            <Text style={st.label}>Quận/Huyện</Text>
            <TextInput style={st.input} value={bn.diaChi_huyen} onChangeText={(v) => capNhatBN('diaChi_huyen', v)} placeholder="Quận 1" />
          </View>
          <View style={st.col}>
            <Text style={st.label}>Tỉnh/Thành phố</Text>
            <TextInput style={st.input} value={bn.diaChi_tinh} onChangeText={(v) => capNhatBN('diaChi_tinh', v)} placeholder="TP. Hồ Chí Minh" />
          </View>
        </View>
        {/* Người giám hộ — bắt buộc với BN < 72 tháng tuổi (TT 18/2020/TT-BYT) */}
        {canHoGiam && (
          <View style={st.guardianBox}>
            <Text style={st.guardianTitle}>👨‍👩‍👧 Người giám hộ — Bắt buộc (BN &lt; 72 tháng)</Text>
            <View style={st.row2Col}>
              <View style={st.col}>
                <Text style={st.label}>Họ tên người giám hộ</Text>
                <TextInput style={st.input} value={bn.tenNguoiThan} onChangeText={(v) => capNhatBN('tenNguoiThan', v.toUpperCase())} placeholder="NGUYỄN THỊ B" autoCapitalize="characters" />
              </View>
              <View style={st.col}>
                <Text style={st.label}>Quan hệ với BN</Text>
                <TextInput style={st.input} value={bn.quanHe} onChangeText={(v) => capNhatBN('quanHe', v)} placeholder="Bố / mẹ / người giám hộ" />
              </View>
            </View>
            <View style={st.row2Col}>
              <View style={st.col}>
                <Text style={st.label}>SĐT người giám hộ</Text>
                <TextInput style={st.input} value={bn.sdtNguoiThan} onChangeText={(v) => capNhatBN('sdtNguoiThan', v)} placeholder="0912345678" keyboardType="phone-pad" />
              </View>
              <View style={st.col}>
                <Text style={st.label}>CCCD người giám hộ</Text>
                <TextInput style={st.input} value={bn.cccdNguoiThan} onChangeText={(v) => capNhatBN('cccdNguoiThan', v.replace(/\D/g, ''))} placeholder="12 chữ số" keyboardType="number-pad" maxLength={12} />
              </View>
            </View>
            {(!bn.tenNguoiThan || !bn.cccdNguoiThan) && (
              <Text style={st.errText}>⚠ Thiếu thông tin giám hộ → BHYT từ chối thanh toán cho bệnh nhi &lt; 72 tháng</Text>
            )}
          </View>
        )}
      </View>

      <View style={st.card}>
        <Text style={st.cardTitle}>B — Quyền lợi BHYT</Text>
        <Text style={st.label}>Mã số thẻ BHYT (15 ký tự)</Text>
        <View style={st.inputValidRow}>
          <TextInput
            style={[st.input, st.inputFlex, bn.maBHYT ? (bhytHopLe ? st.inputOk : st.inputErr) : null]}
            value={bn.maBHYT}
            onChangeText={(v) => capNhatBN('maBHYT', v.toUpperCase().replace(/\s/g, ''))}
            placeholder="VD: DN4152300001234"
            maxLength={15}
            autoCapitalize="characters"
          />
          {bn.maBHYT ? (
            <Text style={[st.validBadge, bhytHopLe ? st.validOk : st.validErr]}>
              {bhytHopLe ? `✓ ${bn.maBHYT.length}/15` : `✗ ${bn.maBHYT.length}/15`}
            </Text>
          ) : null}
        </View>
        {bn.maBHYT && !bhytHopLe && (
          <Text style={st.errText}>⚠ Thẻ không đủ 15 ký tự → Bị từ chối trên Cổng giám định BHXH</Text>
        )}
        <View style={st.row2Col}>
          <View style={st.col}>
            <Text style={st.label}>Hiệu lực từ ngày</Text>
            <TextInput style={st.input} value={bn.bhytTuNgay} onChangeText={(v) => capNhatBN('bhytTuNgay', v)} placeholder="01/01/2025" keyboardType="numbers-and-punctuation" />
          </View>
          <View style={st.col}>
            <Text style={st.label}>Hết hạn ngày</Text>
            <TextInput
              style={[st.input, bhytChuaHetHan === false ? st.inputErr : null]}
              value={bn.bhytDenNgay}
              onChangeText={(v) => capNhatBN('bhytDenNgay', v)}
              placeholder="31/12/2025"
              keyboardType="numbers-and-punctuation"
            />
          </View>
        </View>
        {bhytChuaHetHan === false && (
          <Text style={st.errText}>⚠ Thẻ đã hết hạn — Yêu cầu biên lai gia hạn hoặc tra cứu VssID</Text>
        )}
        <Text style={st.label}>Nơi đăng ký KCB ban đầu</Text>
        <TextInput style={st.input} value={bn.noiKCBBanDau} onChangeText={(v) => capNhatBN('noiKCBBanDau', v)} placeholder="Bệnh viện / Phòng khám đăng ký ban đầu" />
        <Text style={st.label}>Giấy tờ kèm theo (Giấy chuyển tuyến, Giấy hẹn tái khám...)</Text>
        <TextInput
          style={[st.input, { minHeight: 60, textAlignVertical: 'top' }]}
          multiline
          value={bn.giayChuyen}
          onChangeText={(v) => capNhatBN('giayChuyen', v)}
          placeholder="VD: Giấy chuyển tuyến số 123/GT ngày 01/01/2025"
        />
      </View>
        </View>
      )}

      {/* ── C. THÔNG TIN CHUYÊN MÔN BAN ĐẦU ─────────────────── */}
      <View style={st.card}>
        <Text style={st.cardTitle}>C — Thông tin chuyên môn ban đầu</Text>
        <Text style={st.label}>Lý do đến khám / Triệu chứng chính</Text>
        <TextInput
          style={[st.input, { minHeight: 60, textAlignVertical: 'top' }]}
          multiline
          value={bn.lyDoKham}
          onChangeText={(v) => capNhatBN('lyDoKham', v)}
          placeholder="VD: Sụt cân 5 kg trong 1 tháng, chán ăn, mệt mỏi..."
        />
        <View style={st.jciAllergyBox}>
          <Text style={st.jciAllergyTitle}>⚠️ Tiền sử dị ứng — Chỉ số an toàn BN theo JCI (Bắt buộc ghi nhận)</Text>
          <TextInput
            style={[st.input, { minHeight: 60, textAlignVertical: 'top', backgroundColor: '#FFF' }]}
            multiline
            value={bn.tienSuDiUng}
            onChangeText={(v) => capNhatBN('tienSuDiUng', v)}
            placeholder="VD: Dị ứng Penicillin, không dung nạp sữa bò... Ghi 'Không' nếu không có"
          />
        </View>
        <View style={st.row2Col}>
          <View style={st.col}>
            <Text style={st.label}>Tiền sử bệnh cá nhân</Text>
            <TextInput style={[st.input, { minHeight: 70, textAlignVertical: 'top' }]} multiline value={bn.tienSuBenhCaNhan} onChangeText={(v) => capNhatBN('tienSuBenhCaNhan', v)} placeholder="ĐTĐ, THA, phẫu thuật..." />
          </View>
          <View style={st.col}>
            <Text style={st.label}>Tiền sử bệnh gia đình</Text>
            <TextInput style={[st.input, { minHeight: 70, textAlignVertical: 'top' }]} multiline value={bn.tienSuBenhGiaDinh} onChangeText={(v) => capNhatBN('tienSuBenhGiaDinh', v)} placeholder="Bố: ĐTĐ, Mẹ: ung thư..." />
          </View>
        </View>
        <Text style={st.sectionLabel}>📊 Chỉ số sinh tồn (Vitals)</Text>
        <View style={st.row2Col}>
          <View style={st.col}>
            <Text style={st.label}>Mạch (lần/phút)</Text>
            <TextInput style={st.input} value={bn.mach} onChangeText={(v) => capNhatBN('mach', v)} keyboardType="number-pad" placeholder="80" />
          </View>
          <View style={st.col}>
            <Text style={st.label}>Nhiệt độ (°C)</Text>
            <TextInput style={st.input} value={bn.nhietDo} onChangeText={(v) => capNhatBN('nhietDo', v)} keyboardType="decimal-pad" placeholder="37.2" />
          </View>
        </View>
        <View style={st.row2Col}>
          <View style={st.col}>
            <Text style={st.label}>Huyết áp (mmHg)</Text>
            <TextInput style={st.input} value={bn.huyetAp} onChangeText={(v) => capNhatBN('huyetAp', v)} placeholder="120/80" />
          </View>
          <View style={st.col}>
            <Text style={st.label}>Nhịp thở (lần/phút)</Text>
            <TextInput style={st.input} value={bn.nhipTho} onChangeText={(v) => capNhatBN('nhipTho', v)} keyboardType="number-pad" placeholder="18" />
          </View>
        </View>
        <View style={st.row2Col}>
          <View style={st.col}>
            <Text style={st.label}>SpO2 (%)</Text>
            <TextInput style={st.input} value={bn.spO2} onChangeText={(v) => capNhatBN('spO2', v)} keyboardType="number-pad" placeholder="98" />
          </View>
          <View style={st.col}>
            <Text style={st.label}>Bác sĩ chỉ định</Text>
            <TextInput style={st.input} value={bn.bacSiChiDinh} onChangeText={(v) => capNhatBN('bacSiChiDinh', v)} />
          </View>
        </View>
        <View style={st.row2Col}>
          <View style={st.col}>
            <Text style={st.label}>Cân nặng thực tế (kg)</Text>
            <TextInput style={st.input} value={bn.canNang} onChangeText={(v) => capNhatBN('canNang', v)} keyboardType="decimal-pad" />
          </View>
          <View style={st.col}>
            <Text style={st.label}>Chiều cao (cm)</Text>
            <TextInput style={st.input} value={bn.chieuCao} onChangeText={(v) => capNhatBN('chieuCao', v)} keyboardType="decimal-pad" />
          </View>
        </View>
        <View style={st.row2Col}>
          <View style={st.col}>
            <Text style={st.label}>Cân nặng tính TDEE (kg)</Text>
            <TextInput style={[st.input, st.highlightInput]} value={canNangTinhToan} onChangeText={setCanNangTinhToan} keyboardType="decimal-pad" />
          </View>
          <View style={st.col}>
            <Text style={st.label}>BMI</Text>
            <View style={st.valueBox}>
              <Text style={st.valueText}>{bmi || '—'}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={st.card}>
        <Text style={st.cardTitle}>ICD-10 và gợi ý chế độ ăn</Text>
        <Text style={st.label}>Nhập mã ICD-10</Text>
        <TextInput
          style={st.input}
          value={bn.icd10}
          onChangeText={(v) => capNhatBN('icd10', v.toUpperCase())}
          placeholder="VD: E11, E55.9, D50.8, Z00"
          autoCapitalize="characters"
        />
        <View style={st.wrapRow}>
          {ICD10_DINH_DUONG_GOI_Y.map((icd) => (
            <BadgeToggle key={icd.ma} label={`${icd.ma} ${icd.ten}`} active={bn.icd10 === icd.ma} onPress={() => capNhatBN('icd10', icd.ma)} />
          ))}
        </View>

        {goiYCDA.length > 0 && (
          <View style={st.tipBox}>
            <Text style={st.tipTitle}>Gợi ý theo ICD-10</Text>
            {goiYCDA.map((cda) => (
              <TouchableOpacity key={cda.ma} style={st.suggestRow} onPress={() => setMaCdaChon(cda.ma)}>
                <Text style={[st.suggestCode, { backgroundColor: cda.mau }]}>{cda.ma_byt}</Text>
                <Text style={st.suggestText}>{cda.ten}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <View style={st.card}>
        <Text style={st.cardTitle}>Mã chế độ ăn BYT và dạng chế biến</Text>
        {CHE_DO_AN_BENH_LY.map((cda) => (
          <TouchableOpacity key={cda.ma} style={[st.cdaCard, maCdaChon === cda.ma && { borderColor: cda.mau, backgroundColor: `${cda.mau}12` }]} onPress={() => setMaCdaChon(cda.ma)}>
            <Text style={[st.cdaCode, { backgroundColor: cda.mau }]}>{cda.ma_byt}</Text>
            <View style={{ flex: 1 }}>
              <Text style={st.cdaName}>{cda.ten}</Text>
              <Text style={st.cdaDesc}>{cda.mo_ta}</Text>
            </View>
          </TouchableOpacity>
        ))}

        <Text style={st.label}>Dạng chế biến</Text>
        <View style={st.wrapRow}>
          {DANG_CHE_BIEN.map((d) => (
            <BadgeToggle key={d.id} label={d.ten} active={dangCheBien === d.id} onPress={() => setDangCheBien(d.id)} color={MAU_SAC.chinh} />
          ))}
        </View>

        <Text style={st.label}>Chế độ tôn giáo / sở thích</Text>
        <View style={st.wrapRow}>
          {CHE_DO_AN_TON_GIAO_SO_THICH.map((x) => (
            <BadgeToggle key={x.id} label={x.ten} active={cheDoTonGiao.includes(x.id)} onPress={() => setCheDoTonGiao((p) => toggleArray(p, x.id))} color="#0EA5E9" />
          ))}
        </View>

        <Text style={st.label}>Tác nhân dị ứng</Text>
        <View style={st.wrapRow}>
          {TAC_NHAN_DI_UNG.map((x) => (
            <BadgeToggle key={x} label={x} active={diUng.includes(x)} onPress={() => setDiUng((p) => toggleArray(p, x))} color="#DC2626" />
          ))}
        </View>
      </View>

      <View style={st.card}>
        <Text style={st.cardTitle}>Tính năng lượng và tổng kết P-L-G-nước-xơ</Text>
        {HE_SO_HOAT_DONG.map((h) => (
          <TouchableOpacity key={h.id} style={[st.hoatDongBtn, soBeHoatDongId === h.id && st.hoatDongActive]} onPress={() => {
            setSoBeHoatDongId(h.id);
            setHeSoHoatDong(h.he_so);
          }}>
            <Text style={st.hoatDongText}>{h.nhan} (x{h.he_so})</Text>
          </TouchableOpacity>
        ))}

        <View style={st.metricsBox}>
          <Text style={st.metric}>BMR: {bmr || '-'} kcal/ngày</Text>
          <Text style={st.metric}>TDEE: {tdee || '-'} kcal/ngày</Text>
          <Text style={st.metric}>Mục tiêu năng lượng: {mucKcalMucTieu || '-'} kcal/ngày</Text>
          {nlKhuyenNghi && (
            <Text style={st.metric}>Khoảng theo chế độ: {formatRange(nlKhuyenNghi.min, nlKhuyenNghi.max, ' kcal/ngày')}</Text>
          )}
        </View>

        {cdaHienTai && (
          <View style={[st.tipBox, { borderColor: cdaHienTai.mau }]}>
            <Text style={[st.tipTitle, { color: cdaHienTai.mau }]}>[{cdaHienTai.ma_byt}] Lưu ý nhà bếp</Text>
            <Text style={st.tipItem}>Năng lượng: {cdaHienTai.nang_luong_kcal_per_kg?.[0] || '-'}-{cdaHienTai.nang_luong_kcal_per_kg?.[1] || '-'} kcal/kg/ngày</Text>
            <Text style={st.tipItem}>Đạm: {cdaHienTai.protein_g_per_kg?.[0] || '-'}-{cdaHienTai.protein_g_per_kg?.[1] || '-'} g/kg/ngày</Text>
            <Text style={st.tipItem}>Glucid: {cdaHienTai.glucid_phan_tram?.[0] || '-'}-{cdaHienTai.glucid_phan_tram?.[1] || '-'}%</Text>
            <Text style={st.tipItem}>Lipid: {cdaHienTai.chat_beo_phan_tram?.[0] || '-'}-{cdaHienTai.chat_beo_phan_tram?.[1] || '-'}%</Text>
            {cdaHienTai.natri_mg_max ? <Text style={st.tipItem}>Giới hạn natri: ≤ {cdaHienTai.natri_mg_max} mg/ngày</Text> : null}
            {cdaHienTai.kali_mg_max ? <Text style={st.tipItem}>Giới hạn kali: ≤ {cdaHienTai.kali_mg_max} mg/ngày</Text> : null}
            {cdaHienTai.phospho_mg_max ? <Text style={st.tipItem}>Giới hạn phospho: ≤ {cdaHienTai.phospho_mg_max} mg/ngày</Text> : null}
            <Text style={st.tipItem}>Nguyên tắc: {cdaHienTai.nguyen_tac_bep}</Text>
            <Text style={st.tipItem}>Nên ăn: {(cdaHienTai.nen_an || []).join(', ')}</Text>
            <Text style={st.tipItem}>Hạn chế: {(cdaHienTai.han_che || []).join(', ')}</Text>
          </View>
        )}

        {macro && (
          <View style={st.macroBox}>
            <Text style={st.macroTitle}>Tổng kết dinh dưỡng ngày</Text>
            <Text style={st.macroLine}>P (đạm): {macro.protein_range_g_per_kg ? `${macro.protein_range_g_per_kg[0]}-${macro.protein_range_g_per_kg[1]} g/kg` : 'N/A'}</Text>
            <Text style={st.macroLine}>L (lipid): {macro.lipid_g.min}-{macro.lipid_g.max} g/ngày</Text>
            <Text style={st.macroLine}>G (glucid): {macro.glucid_g.min}-{macro.glucid_g.max} g/ngày</Text>
            <Text style={st.macroLine}>Nước: {macro.nuoc_ml_per_kg[0]}-{macro.nuoc_ml_per_kg[1]} ml/kg/ngày</Text>
            <Text style={st.macroLine}>Xơ: {macro.xo_g_per_ngay[0]}-{macro.xo_g_per_ngay[1]} g/ngày</Text>
          </View>
        )}
      </View>

      {nhuCauTongHop && (
        <View style={st.card}>
          <Text style={st.cardTitle}>Nhu cầu dinh dưỡng và kế hoạch can thiệp chi tiết (BYT)</Text>
          <Text style={st.metric}>Tổng nhu cầu năng lượng: {nhuCauTongHop.tongNangLuong.min}-{nhuCauTongHop.tongNangLuong.max} kcal/ngày (mục tiêu {nhuCauTongHop.tongNangLuong.mucTieu} kcal).</Text>
          <Text style={st.metric}>Nhu cầu nước: khoảng {nhuCauTongHop.nuocMl} ml/ngày.</Text>
          <Text style={st.metric}>Vi chất trọng tâm: Na ≤ {nhuCauTongHop.viChat?.natri_mg} mg, K {nhuCauTongHop.viChat?.kali_mg} mg, Ca {nhuCauTongHop.viChat?.canxi_mg} mg, Fe {nhuCauTongHop.viChat?.sat_mg} mg, Zn {nhuCauTongHop.viChat?.kem_mg} mg, Vitamin D {nhuCauTongHop.viChat?.vitamin_d_IU} IU.</Text>

          <Text style={st.macroTitle}>Phân bổ theo bữa</Text>
          {nhuCauTongHop.phanBoBua.map((x) => (
            <Text key={x.bua} style={st.macroLine}>{x.bua}: {Math.round(x.tyLe * 100)}% (~{x.kcal} kcal)</Text>
          ))}

          <Text style={st.macroTitle}>Kế hoạch can thiệp</Text>
          {nhuCauTongHop.keHoachCanThiep.map((x, i) => (
            <Text key={i} style={st.macroLine}>- {x}</Text>
          ))}
        </View>
      )}

      <View style={st.card}>
        <Text style={st.cardTitle}>Lời dặn bác sĩ (tự lưu và cho phép bổ sung)</Text>
        <TextInput
          style={[st.input, { minHeight: 90, textAlignVertical: 'top' }]}
          multiline
          value={ghiChuChiDinh}
          onChangeText={setGhiChuChiDinh}
          placeholder="Nhập lời dặn, hướng dẫn theo dõi, hẹn tái khám..."
        />
        <Text style={st.autosaveText}>Đang bật chế độ tự lưu sau 1.2 giây.</Text>
        <TouchableOpacity style={st.secondaryBtn} onPress={luuNhatKyGhiChu}>
          <Text style={st.secondaryBtnText}>Thêm vào nhật ký ghi chú</Text>
        </TouchableOpacity>
        {lichSuGhiChu.slice(0, 3).map((x) => (
          <View key={x.id || x.thoiGian} style={st.historyRow}>
            <Text style={st.historyHead}>{x.bacSi || 'Bác sĩ'} - {new Date(x.thoiGian || Date.now()).toLocaleString('vi-VN')}</Text>
            <Text style={st.historyBody}>{x.noiDung}</Text>
          </View>
        ))}
      </View>

      <View style={st.card}>
        <Text style={st.cardTitle}>Kiểm tra tương tác Thuốc-Thức ăn</Text>
        <TextInput
          style={[st.input, { minHeight: 80, textAlignVertical: 'top' }]}
          multiline
          value={thuocText}
          onChangeText={setThuocText}
          placeholder="VD: Warfarin, Metformin, Atorvastatin"
        />
        <TouchableOpacity style={st.secondaryBtn} onPress={kiemTraTuongTac}>
          <Text style={st.secondaryBtnText}>Kiểm tra tương tác</Text>
        </TouchableOpacity>
        {danhSachTuongTac.map((tt, idx) => (
          <View key={`${tt.thuoc}-${idx}`} style={st.warnRow}>
            <Text style={st.warnTitle}>{tt.muc_do} - {tt.thuoc}</Text>
            <Text style={st.warnBody}>Thức ăn: {tt.thuc_an}</Text>
            <Text style={st.warnBody}>{tt.canh_bao}</Text>
          </View>
        ))}
      </View>

      <View style={st.card}>
        <Text style={st.cardTitle}>Yêu cầu hội chẩn dinh dưỡng</Text>
        <TextInput
          style={[st.input, { minHeight: 80, textAlignVertical: 'top' }]}
          multiline
          value={lyDoHoiChan}
          onChangeText={setLyDoHoiChan}
          placeholder="Lý do hội chẩn"
        />
        <TouchableOpacity style={[st.secondaryBtn, dangGửiHoiChan && st.disabled]} onPress={guiHoiChan} disabled={dangGửiHoiChan}>
          <Text style={st.secondaryBtnText}>{dangGửiHoiChan ? 'Đang gửi...' : 'Gửi hội chẩn'}</Text>
        </TouchableOpacity>
      </View>

      <View style={st.actionRow}>
        <TouchableOpacity style={[st.primaryBtn, dangLuu && st.disabled]} onPress={luuChiDinh} disabled={dangLuu}>
          <Text style={st.primaryBtnText}>{dangLuu ? 'Đang lưu...' : 'Lưu phiếu chỉ định'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={st.printBtn} onPress={inPhieuTuVan}>
          <Text style={st.printBtnText}>In kết quả tư vấn</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E7EEF5' },
  scroll: { padding: 16 },
  pageTitle: { fontFamily: FONT_CHU.chinh, fontSize: 22, fontWeight: '700', color: '#0F172A' },
  pageSubTitle: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginBottom: 14 },

  card: { backgroundColor: 'rgba(255,255,255,0.58)', borderRadius: 20, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.48)', boxShadow: '0px 10px 28px rgba(148,163,184,0.18)', elevation: 4 },
  detailSectionWrap: { gap: 0 },
  cardTitle: { fontFamily: FONT_CHU.chinh, fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 10 },
  label: { fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '600', color: '#374151', marginTop: 6, marginBottom: 4 },

  row2Col: { flexDirection: 'row', gap: 10 },
  col: { flex: 1 },
  input: { fontFamily: FONT_CHU.chinh, backgroundColor: 'rgba(255,255,255,0.62)', borderWidth: 1, borderColor: 'rgba(148,163,184,0.28)', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 8, color: '#0F172A' },
  highlightInput: { borderColor: '#0EA5E9', borderWidth: 1.5 },

  genderRow: { flexDirection: 'row', gap: 8 },
  genderBtn: { flex: 1, alignItems: 'center', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, paddingVertical: 10 },
  genderActive: { backgroundColor: MAU_SAC.chinh, borderColor: MAU_SAC.chinh },
  genderText: { fontFamily: FONT_CHU.chinh, color: '#000000', fontWeight: '600' },
  genderTextActive: { color: '#FFF' },

  valueBox: { borderWidth: 1, borderColor: 'rgba(148,163,184,0.28)', borderRadius: 14, paddingVertical: 8, paddingHorizontal: 12, backgroundColor: 'rgba(255,255,255,0.5)' },
  valueText: { fontFamily: FONT_CHU.chinh, color: '#0F172A', fontWeight: '700' },

  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  badgeToggle: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(148,163,184,0.28)', backgroundColor: 'rgba(255,255,255,0.52)' },
  badgeToggleText: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000' },

  cdaCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, borderWidth: 1.2, borderColor: 'rgba(148,163,184,0.24)', padding: 10, marginBottom: 8, backgroundColor: 'rgba(255,255,255,0.42)' },
  cdaCode: { color: '#FFF', fontFamily: FONT_CHU.chinh, fontWeight: '700', fontSize: 11, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 6, marginRight: 10 },
  cdaName: { fontFamily: FONT_CHU.chinh, fontSize: 14, fontWeight: '700', color: '#000000' },
  cdaDesc: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000' },

  tipBox: { marginTop: 10, borderRadius: 16, padding: 10, borderWidth: 1, borderColor: 'rgba(34,197,94,0.2)', backgroundColor: 'rgba(240,253,244,0.58)' },
  tipTitle: { fontFamily: FONT_CHU.chinh, fontSize: 13, fontWeight: '700', color: '#166534', marginBottom: 6 },
  tipItem: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', paddingVertical: 2 },
  suggestRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  suggestCode: { color: '#FFF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginRight: 8, fontFamily: FONT_CHU.chinh, fontSize: 11, fontWeight: '700' },
  suggestText: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000' },

  hoatDongBtn: { borderWidth: 1, borderColor: 'rgba(148,163,184,0.24)', borderRadius: 14, padding: 9, marginBottom: 6, backgroundColor: 'rgba(255,255,255,0.46)' },
  hoatDongActive: { borderColor: MAU_SAC.chinh, backgroundColor: MAU_SAC.phu },
  hoatDongText: { fontFamily: FONT_CHU.chinh, color: '#000000', fontSize: 12 },

  metricsBox: { marginTop: 8, borderRadius: 16, padding: 10, backgroundColor: 'rgba(240,249,255,0.65)', borderWidth: 1, borderColor: 'rgba(125,211,252,0.5)' },
  metric: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#0C4A6E', paddingVertical: 2 },

  macroBox: { marginTop: 10, borderRadius: 16, padding: 10, backgroundColor: 'rgba(255,255,255,0.48)', borderWidth: 1, borderColor: 'rgba(229,231,235,0.7)' },
  macroTitle: { fontFamily: FONT_CHU.chinh, fontSize: 13, fontWeight: '700', color: '#1E293B', marginBottom: 6 },
  macroLine: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#374151', paddingVertical: 2 },

  autosaveText: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000', marginTop: 6 },
  historyRow: { borderTopWidth: 1, borderColor: '#E2E8F0', marginTop: 8, paddingTop: 8 },
  historyHead: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000' },
  historyBody: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginTop: 2 },

  warnRow: { marginTop: 8, borderRadius: 14, borderLeftWidth: 3, borderLeftColor: '#DC2626', padding: 8, backgroundColor: 'rgba(254,242,242,0.7)' },
  warnTitle: { fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '700', color: '#991B1B' },
  warnBody: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#7F1D1D', marginTop: 2 },

  actionRow: { gap: 8 },
  primaryBtn: { backgroundColor: '#0F766E', borderRadius: 16, paddingVertical: 12, alignItems: 'center', boxShadow: '0px 10px 20px rgba(15,118,110,0.18)', elevation: 3 },
  primaryBtnText: { fontFamily: FONT_CHU.chinh, color: '#FFF', fontWeight: '700' },
  secondaryBtn: { marginTop: 8, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(14,165,233,0.28)', paddingVertical: 9, alignItems: 'center', backgroundColor: 'rgba(239,246,255,0.62)' },
  secondaryBtnText: { fontFamily: FONT_CHU.chinh, color: '#0C4A6E', fontWeight: '700' },
  printBtn: { backgroundColor: '#0F172A', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  printBtnText: { fontFamily: FONT_CHU.chinh, color: '#FFF', fontWeight: '700' },
  disabled: { opacity: 0.5 },
// Append to StyleSheet (added via separate object merge is not supported;
// adding here at end file level — styles already defined above, adding missing:)
});

