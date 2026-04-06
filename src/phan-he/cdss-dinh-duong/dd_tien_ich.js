// ================================================================
// FILE: dd_tien_ich.js
// HAM TINH TOAN DINH DUONG LAM SANG
// ================================================================

import { CHE_DO_AN_BENH_LY, TANG_CAN_THAI_KY, TUONG_TAC_THUOC_THUC_AN } from './dd_hang_so';

// ── SÀNG LỌC NHI (PHIẾU DD-04 — HỘI NHI KHOA VN 2024) ──────────

/**
 * Tính tổng điểm sàng lọc nguy cơ SDD cấp nội trú (5 câu, mỗi câu 1 điểm).
 * @param {{ [id: number]: boolean }} dapAn
 */
export function tinhDiemSangLocNhiNhapVien(dapAn) {
  let tong = 0;
  for (let i = 1; i <= 5; i++) {
    if (dapAn[i]) tong += 1;
  }
  return tong;
}

/**
 * Phân loại kết quả sàng lọc nhi nội trú theo Phiếu DD-04.
 * @param {number} tongDiem 0-5
 */
export function phanLoaiSangLocNhiNhapVien(tongDiem) {
  if (tongDiem >= 5) {
    return {
      muc: 'SDD nặng và/hoặc nguy cơ cao',
      mau: '#B91C1C',
      bieu_tuong: '🔴',
      tongDiem,
      hanh_dong: 'Can thiệp dinh dưỡng ngay. Tái đánh giá mỗi 5 ngày hoặc theo ý kiến chuyên khoa dinh dưỡng.',
      ke_hoach: ['Hội chẩn/khám dinh dưỡng (khuyến khích)', 'Can thiệp chế độ DD bệnh lý + bổ sung ONS phù hợp', 'Xây dựng thực đơn', 'Báo ăn'],
    };
  }
  if (tongDiem >= 1) {
    return {
      muc: 'SDD vừa và/hoặc nguy cơ trung bình',
      mau: '#D97706',
      bieu_tuong: '🟡',
      tongDiem,
      hanh_dong: 'Khuyến cáo can thiệp dinh dưỡng. Tái đánh giá nguy cơ sau mỗi 5–7 ngày hoặc sớm hơn nếu cần.',
      ke_hoach: ['Tư vấn tăng cường DD, chỉ định ONS và chế độ ăn phù hợp bệnh lý', 'Hướng dẫn khám DD/xây dựng thực đơn (nếu cần)', 'Báo ăn'],
    };
  }
  return {
    muc: 'Không SDD và nguy cơ thấp',
    mau: '#16A34A',
    bieu_tuong: '✅',
    tongDiem,
    hanh_dong: 'Đánh giá lại sau 7 ngày.',
    ke_hoach: ['Chỉ định chế độ ăn theo lứa tuổi', 'Báo ăn (nếu cần)'],
  };
}

/**
 * Phân loại kết quả z-score ngoại trú theo WHO và can thiệp theo Phiếu DD-04.
 * @param {string} ccT  - id từ ZSCORE_CC_T
 * @param {string} cnT  - id từ ZSCORE_CN_T
 * @param {string} cnCC - id từ ZSCORE_CN_CC  (trẻ < 5t)
 * @param {string} bmiT - id từ ZSCORE_BMI_T  (trẻ ≥ 5t)
 * @param {boolean} benhLy - có bệnh lý cần đổi chế độ ăn
 */
export function phanLoaiNhiNgoaiTru({ ccT, cnT, cnCC, bmiT, benhLy }) {
  const ketQua = [];

  const mapCCT = { NANG: 'SDD thấp còi mức độ nặng', VUA: 'SDD thấp còi mức độ trung bình', NGUY_CO: 'Nguy cơ SDD thấp còi' };
  const mapCNT = { NANG: 'SDD nhẹ cân TB-nặng', NGUY_CO: 'Nguy cơ SDD nhẹ cân', THUA_CAN: 'Thừa cân - Béo phì' };
  const mapCNCC = { NANG: 'SDD gầy còm TB-nặng', NGUY_CO: 'Nguy cơ SDD cấp (gầy còm)', THUA_CAN: 'Thừa cân - Béo phì' };
  const mapBMIT = { NANG: 'SDD gầy còm TB-nặng', NGUY_CO: 'Nguy cơ SDD cấp (gầy còm)', THUA_CAN: 'Thừa cân - Béo phì' };

  const addEntry = (chi_so, map, id) => {
    if (!id || id === 'BINH_THUONG') return;
    ketQua.push({ chi_so, phan_loai: map[id] || id, can_thiep: id === 'THUA_CAN' ? 'Hướng dẫn khám DD/xây dựng thực đơn' : 'Tư vấn DD + bổ sung ONS 3-6 tháng để bắt kịp tăng trưởng' });
  };

  addEntry('CC/T', mapCCT, ccT);
  addEntry('CN/T', mapCNT, cnT);
  if (cnCC) addEntry('CN/CC', mapCNCC, cnCC);
  if (bmiT) addEntry('BMI/T', mapBMIT, bmiT);
  if (benhLy) ketQua.push({ chi_so: 'Bệnh lý', phan_loai: 'Cần thay đổi chế độ ăn', can_thiep: 'Hướng dẫn chế độ ăn phù hợp tình trạng bệnh lý' });

  const coNguyHiem = ketQua.some(k => k.phan_loai?.includes('nặng') || k.phan_loai?.includes('TB-nặng'));
  const coNguyKo = ketQua.some(k => k.phan_loai?.includes('Nguy cơ'));

  if (ketQua.length === 0) {
    return { muc: 'Bình thường', mau: '#16A34A', bieu_tuong: '✅', chi_tiet: [], khuyen_nghi: 'Tiếp tục chế độ ăn phù hợp lứa tuổi.' };
  }
  return {
    muc: coNguyHiem ? 'SDD cần can thiệp' : coNguyKo ? 'Có nguy cơ SDD' : 'Thừa cân/Bệnh lý',
    mau: coNguyHiem ? '#DC2626' : coNguyKo ? '#F59E0B' : '#7C3AED',
    bieu_tuong: coNguyHiem ? '🔴' : coNguyKo ? '🟡' : '🟣',
    chi_tiet: ketQua,
    khuyen_nghi: coNguyHiem || coNguyKo ? 'Tư vấn DD + bổ sung ONS 3-6 tháng. Hướng dẫn khám DD/xây dựng thực đơn nếu cần.' : 'Hướng dẫn khám DD/xây dựng thực đơn.',
  };
}

export function tinhBMI(canNang_kg, chieuCao_m) {
  const c = parseFloat(chieuCao_m);
  const w = parseFloat(canNang_kg);
  if (!w || !c || c <= 0) return null;
  return +(w / (c * c)).toFixed(1);
}

export function phanLoaiBMI(bmi) {
  if (bmi === null || isNaN(bmi)) return null;
  if (bmi < 16.0) return { nhom: 'Thieu can do 3', mau: '#7F1D1D' };
  if (bmi < 17.0) return { nhom: 'Thieu can do 2', mau: '#991B1B' };
  if (bmi < 18.5) return { nhom: 'Thieu can do 1', mau: '#F87171' };
  if (bmi < 23.0) return { nhom: 'Binh thuong', mau: '#16A34A' };
  if (bmi < 25.0) return { nhom: 'Thua can', mau: '#F59E0B' };
  if (bmi < 30.0) return { nhom: 'Beo phi do 1', mau: '#EF4444' };
  if (bmi < 35.0) return { nhom: 'Beo phi do 2', mau: '#DC2626' };
  return { nhom: 'Beo phi do 3', mau: '#7F1D1D' };
}

export function tinhBMR({ gioiTinh, canNang_kg, chieuCao_cm, tuoi_nam }) {
  const w = parseFloat(canNang_kg);
  const h = parseFloat(chieuCao_cm);
  const a = parseFloat(tuoi_nam);
  if (!w || !h || !a) return null;
  if (gioiTinh === 'NAM') {
    return Math.round(88.362 + 13.397 * w + 4.799 * h - 5.677 * a);
  }
  return Math.round(447.593 + 9.247 * w + 3.098 * h - 4.33 * a);
}

export function tinhTDEE(bmr, heSoHoatDong) {
  if (!bmr || !heSoHoatDong) return null;
  return Math.round(bmr * heSoHoatDong);
}

export function tinhNLKhuyenNghi(canNang_kg, maCheDoAn) {
  const w = parseFloat(canNang_kg);
  if (!w || !maCheDoAn) return null;
  const cda = CHE_DO_AN_BENH_LY.find((c) => c.ma === maCheDoAn || c.ma_byt === maCheDoAn);
  if (!cda || !cda.nang_luong_kcal_per_kg) return null;
  const [min, max] = cda.nang_luong_kcal_per_kg;
  return { min: Math.round(min * w), max: Math.round(max * w) };
}

export function tinhNRS2002(tinhTrangDiem, benhDiem, tuoi) {
  const a = parseInt(tinhTrangDiem, 10) || 0;
  const b = parseInt(benhDiem, 10) || 0;
  const tuoiBonus = parseInt(tuoi, 10) >= 70 ? 1 : 0;
  return a + b + tuoiBonus;
}

export function phanLoaiNRS2002(tongDiem) {
  if (tongDiem >= 5) {
    return {
      muc: 'Nguy co suy dinh duong cao',
      mau: '#B91C1C',
      bieu_tuong: '🔴',
      nguy_co: 'Nguy co suy dinh duong MUC CAO',
      theo_doi: 'Theo doi moi 48 gio den khi on dinh, toi thieu 2 tuan.',
      hanh_dong: 'Can thiep dinh duong ngay va hoi chan trong 24h.',
    };
  }
  if (tongDiem >= 3) {
    return {
      muc: 'Nguy co suy dinh duong',
      mau: '#DC2626',
      bieu_tuong: '⚠️',
      nguy_co: 'Nguy co suy dinh duong MUC TRUNG BINH',
      theo_doi: 'Danh gia lai moi 3-7 ngay trong 2 tuan dau.',
      hanh_dong: 'Lap phac do can thiep va theo doi sat.',
    };
  }
  return {
    muc: 'Chua co nguy co suy dinh duong ro',
    mau: '#16A34A',
    bieu_tuong: '✅',
    nguy_co: 'Nguy co thap',
    theo_doi: 'Danh gia lai sau 2 tuan hoac som hon neu dien bien xau.',
    hanh_dong: 'Duy tri theo doi thuong quy.',
  };
}

export function tinhStrongKids(dapAn, cauHoi) {
  let tong = 0;
  cauHoi.forEach((q) => {
    if (dapAn[q.id]) tong += q.diem_neu_co;
  });
  return tong;
}

export function phanLoaiStrongKids(tong) {
  if (tong >= 4) {
    return {
      muc: 'Nguy co cao',
      mau: '#DC2626',
      bieu_tuong: '🔴',
      nguy_co: 'Nguy co suy dinh duong nhi MUC CAO',
      theo_doi: 'Theo doi hang ngay trong 2 tuan dau.',
      khuyen_nghi: 'Hoi chan dinh duong nhi trong 24h.',
    };
  }
  if (tong >= 1) {
    return {
      muc: 'Nguy co trung binh',
      mau: '#F59E0B',
      bieu_tuong: '🟡',
      nguy_co: 'Nguy co suy dinh duong nhi MUC TRUNG BINH',
      theo_doi: 'Danh gia lai moi 3-7 ngay trong 2 tuan.',
      khuyen_nghi: 'Bo sung khau phan va tai danh gia.',
    };
  }
  return {
    muc: 'Nguy co thap',
    mau: '#16A34A',
    bieu_tuong: '🟢',
    nguy_co: 'Nguy co thap',
    theo_doi: 'Danh gia lai sau 2 tuan.',
    khuyen_nghi: 'Theo doi thuong quy.',
  };
}

export function tinhMNA(dapAn, cauHoi) {
  let tong = 0;
  cauHoi.forEach((q) => {
    if (dapAn[q.id] !== null && dapAn[q.id] !== undefined) {
      tong += parseInt(dapAn[q.id], 10) || 0;
    }
  });
  return tong;
}

export function phanLoaiMNA(tong) {
  if (tong >= 12) {
    return {
      muc: 'Tinh trang dinh duong binh thuong',
      mau: '#16A34A',
      bieu_tuong: '✅',
      nguy_co: 'Nguy co thap',
      theo_doi: 'Danh gia lai sau 2 tuan.',
    };
  }
  if (tong >= 8) {
    return {
      muc: 'Co nguy co suy dinh duong',
      mau: '#F59E0B',
      bieu_tuong: '⚠️',
      nguy_co: 'Nguy co suy dinh duong MUC TRUNG BINH',
      theo_doi: 'Danh gia lai moi 1 tuan trong 2 tuan dau.',
    };
  }
  return {
    muc: 'Suy dinh duong',
    mau: '#DC2626',
    bieu_tuong: '🔴',
    nguy_co: 'Nguy co suy dinh duong MUC CAO',
    theo_doi: 'Theo doi sat 48-72 gio, toi thieu 2 tuan.',
  };
}

export function tinhTangCanThaiKy(bmiTruocThai, tuanThai, canHienTai_kg, canTruocThai_kg) {
  const bmi = parseFloat(bmiTruocThai);
  const tuan = parseInt(tuanThai, 10);
  const canHT = parseFloat(canHienTai_kg);
  const canTT = parseFloat(canTruocThai_kg);
  if (!bmi || !tuan || !canHT || !canTT) return null;

  const nhom = TANG_CAN_THAI_KY.find((n) => {
    if (n.bmi_min && n.bmi_max) return bmi >= n.bmi_min && bmi < n.bmi_max;
    if (!n.bmi_min) return bmi < n.bmi_max;
    return bmi >= n.bmi_min;
  });
  if (!nhom) return null;

  const tangCanThucTe = +(canHT - canTT).toFixed(1);
  let tangCanDuKien_min;
  let tangCanDuKien_max;
  if (tuan <= 12) {
    tangCanDuKien_min = 0.5;
    tangCanDuKien_max = 2;
  } else {
    const tuanPha2 = tuan - 12;
    tangCanDuKien_min = +(0.5 + tuanPha2 * nhom.hang_tuan_kg[0]).toFixed(1);
    tangCanDuKien_max = +(2 + tuanPha2 * nhom.hang_tuan_kg[1]).toFixed(1);
  }

  let trangThai;
  let mau;
  if (tangCanThucTe < tangCanDuKien_min) {
    trangThai = 'Tang can thap hon khuyen nghi';
    mau = '#3B82F6';
  } else if (tangCanThucTe > tangCanDuKien_max) {
    trangThai = 'Tang can cao hon khuyen nghi';
    mau = '#EF4444';
  } else {
    trangThai = 'Tang can trong nguong khuyen nghi';
    mau = '#16A34A';
  }

  return { nhom: nhom.nhom, mauNhom: nhom.mau, tangCanThucTe, tangCanDuKien_min, tangCanDuKien_max, trangThai, mau };
}

export function goiYCheDoAn(icd10String) {
  if (!icd10String || !icd10String.trim()) return [];
  const code = icd10String.trim().toUpperCase();
  return CHE_DO_AN_BENH_LY.filter((cda) => cda.icd10.some((i) => code.startsWith(i)));
}

export function kiemTraTuongTacThuocAn(danhSachThuoc) {
  if (!danhSachThuoc || danhSachThuoc.length === 0) return [];
  const canhBao = [];
  danhSachThuoc.forEach((tenThuoc) => {
    const tenLower = tenThuoc.toLowerCase().trim();
    TUONG_TAC_THUOC_THUC_AN.forEach((tt) => {
      const trung = tt.tu_khoa.some((k) => tenLower.includes(k));
      if (trung) canhBao.push({ ...tt, thuoc_nhap: tenThuoc });
    });
  });
  const used = new Set();
  return canhBao.filter((c) => {
    const key = c.thuoc + c.thuc_an;
    if (used.has(key)) return false;
    used.add(key);
    return true;
  });
}

export function tinhMacroTheoTyLe(tongKcal, cda) {
  const kcal = parseFloat(tongKcal);
  if (!kcal || !cda) return null;

  const pRange = cda.protein_g_per_kg || null;
  const gRange = cda.glucid_phan_tram || [50, 55];
  const lRange = cda.chat_beo_phan_tram || [25, 30];

  const glucid_g = {
    min: Math.round((kcal * (gRange[0] / 100)) / 4),
    max: Math.round((kcal * (gRange[1] / 100)) / 4),
  };
  const lipid_g = {
    min: Math.round((kcal * (lRange[0] / 100)) / 9),
    max: Math.round((kcal * (lRange[1] / 100)) / 9),
  };

  return {
    protein_range_g_per_kg: pRange,
    glucid_g,
    lipid_g,
    nuoc_ml_per_kg: cda.nuoc_ml_per_kg || [30, 35],
    xo_g_per_ngay: cda.xơ_g_per_ngay || [20, 30],
  };
}

// ── NHU CẦU DINH DƯỠNG TỔNG HỢP (BÁM SÁT THỰC HÀNH BYT) ──────
function xacDinhMucNangLuongKg({ loaiDoiTuong, tuoi, coThai }) {
  const t = parseFloat(tuoi) || 0;
  if (coThai || loaiDoiTuong === 'PHU_NU_CO_THAI') return [30, 35];
  if (loaiDoiTuong === 'TRE_EM') {
    if (t < 1) return [90, 110];
    if (t < 6) return [80, 95];
    if (t < 11) return [65, 80];
    return [50, 65];
  }
  if (loaiDoiTuong === 'NGUOI_CAO_TUOI' || t >= 65) return [25, 30];
  return [25, 30];
}

export function tinhNhuCauNuoc(canNang_kg, loaiDoiTuong) {
  const w = parseFloat(canNang_kg);
  if (!w) return null;
  if (loaiDoiTuong === 'TRE_EM') {
    // Holliday-Segar: ml/ngày
    if (w <= 10) return Math.round(w * 100);
    if (w <= 20) return Math.round(1000 + (w - 10) * 50);
    return Math.round(1500 + (w - 20) * 20);
  }
  return Math.round(w * 30);
}

export function tinhViChatKhuyenNghi({ gioiTinh, tuoi, loaiDoiTuong, coThai = false }) {
  const t = parseFloat(tuoi) || 0;
  const nu = gioiTinh === 'NỮ' || gioiTinh === 'NU';
  const tre = loaiDoiTuong === 'TRE_EM' || t < 18;
  const caoTuoi = loaiDoiTuong === 'NGUOI_CAO_TUOI' || t >= 65;
  const thai = coThai || loaiDoiTuong === 'PHU_NU_CO_THAI';

  if (thai) {
    return {
      natri_mg: 2000,
      kali_mg: 2900,
      canxi_mg: 1200,
      sat_mg: 27,
      kem_mg: 11,
      vitamin_d_IU: 600,
      vitamin_c_mg: 85,
      acid_folic_mcg: 600,
      vitamin_b12_mcg: 2.6,
    };
  }
  if (tre) {
    return {
      natri_mg: 1500,
      kali_mg: 2300,
      canxi_mg: 1000,
      sat_mg: 10,
      kem_mg: 8,
      vitamin_d_IU: 600,
      vitamin_c_mg: 45,
      acid_folic_mcg: 300,
      vitamin_b12_mcg: 1.8,
    };
  }
  if (caoTuoi) {
    return {
      natri_mg: 2000,
      kali_mg: 3500,
      canxi_mg: 1200,
      sat_mg: nu ? 8 : 8,
      kem_mg: nu ? 8 : 11,
      vitamin_d_IU: 800,
      vitamin_c_mg: nu ? 75 : 90,
      acid_folic_mcg: 400,
      vitamin_b12_mcg: 2.4,
    };
  }
  return {
    natri_mg: 2000,
    kali_mg: 3500,
    canxi_mg: 1000,
    sat_mg: nu ? 18 : 8,
    kem_mg: nu ? 8 : 11,
    vitamin_d_IU: 600,
    vitamin_c_mg: nu ? 75 : 90,
    acid_folic_mcg: 400,
    vitamin_b12_mcg: 2.4,
  };
}

export function tinhNhuCauDinhDuongTongHop({
  canNang,
  chieuCao,
  tuoi,
  gioiTinh,
  loaiDoiTuong,
  heSoHoatDong = 1.2,
  maCheDoAn = null,
}) {
  const w = parseFloat(canNang);
  if (!w) return null;

  const t = parseFloat(tuoi) || 0;
  const c = parseFloat(chieuCao) || 0;
  const bmr = c && t ? tinhBMR({ gioiTinh, canNang_kg: w, chieuCao_cm: c, tuoi_nam: t }) : null;
  const tdee = bmr ? tinhTDEE(bmr, heSoHoatDong) : null;

  const cda = maCheDoAn ? CHE_DO_AN_BENH_LY.find((x) => x.ma === maCheDoAn || x.ma_byt === maCheDoAn) : null;
  const [kcalMinKg, kcalMaxKg] = cda?.nang_luong_kcal_per_kg || xacDinhMucNangLuongKg({ loaiDoiTuong, tuoi: t });

  const tongNangLuong = {
    min: Math.round(kcalMinKg * w),
    max: Math.round(kcalMaxKg * w),
    mucTieu: tdee ? Math.round((Math.round(kcalMinKg * w) + Math.round(kcalMaxKg * w) + tdee) / 3) : Math.round((kcalMinKg + kcalMaxKg) * w / 2),
  };

  const macro = tinhMacroTheoTyLe(tongNangLuong.mucTieu, cda || {
    protein_g_per_kg: loaiDoiTuong === 'TRE_EM' ? [1.2, 1.8] : [1.0, 1.2],
    glucid_phan_tram: [50, 55],
    chat_beo_phan_tram: [25, 30],
    nuoc_ml_per_kg: [30, 35],
    xơ_g_per_ngay: [20, 30],
  });

  const nuocMl = tinhNhuCauNuoc(w, loaiDoiTuong);
  const viChat = tinhViChatKhuyenNghi({ gioiTinh, tuoi: t, loaiDoiTuong, coThai: loaiDoiTuong === 'PHU_NU_CO_THAI' });

  const phanBoBua = [
    { bua: 'Sáng', tyLe: 0.25 },
    { bua: 'Trưa', tyLe: 0.35 },
    { bua: 'Chiều', tyLe: 0.30 },
    { bua: 'Phụ', tyLe: 0.10 },
  ].map((x) => ({ ...x, kcal: Math.round(tongNangLuong.mucTieu * x.tyLe) }));

  const keHoachCanThiep = [
    `Năng lượng mục tiêu ${tongNangLuong.mucTieu} kcal/ngày (${tongNangLuong.min}-${tongNangLuong.max} kcal/ngày).`,
    `Đạm theo mục tiêu ${macro?.protein_range_g_per_kg?.[0] || 1.0}-${macro?.protein_range_g_per_kg?.[1] || 1.2} g/kg/ngày; glucid ${macro?.glucid_g?.min || '-'}-${macro?.glucid_g?.max || '-'} g; lipid ${macro?.lipid_g?.min || '-'}-${macro?.lipid_g?.max || '-'} g.`,
    `Nhu cầu nước khoảng ${nuocMl || '-'} ml/ngày, điều chỉnh theo bệnh lý và dịch vào/ra.`,
    'Bổ sung vi chất theo nhu cầu khuyến nghị, ưu tiên qua chế độ ăn; cân nhắc chế phẩm khi nguy cơ thiếu hụt cao.',
    'Theo dõi đáp ứng sau 48-72 giờ và tái lượng giá hàng tuần hoặc sớm hơn nếu diễn biến nặng.',
  ];

  return {
    bmr,
    tdee,
    tongNangLuong,
    macro,
    nuocMl,
    viChat,
    phanBoBua,
    keHoachCanThiep,
  };
}

export function formatNgayGio(date) {
  if (!date) return '';
  return new Date(date).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function tinhGioTuNhapVien(thoiGianNhapVien) {
  if (!thoiGianNhapVien) return null;
  const ms = new Date() - new Date(thoiGianNhapVien);
  return +(ms / 3600000).toFixed(1);
}

export function formatRange(min, max, donvi = '') {
  if (min === null || min === undefined) {
    if (max === null || max === undefined) return 'N/A';
    return `<= ${max}${donvi}`;
  }
  if (max === null || max === undefined) return `>= ${min}${donvi}`;
  return `${min}-${max}${donvi}`;
}

export function formatGioiTinh(gioiTinh) {
  if (!gioiTinh) return '';
  if (gioiTinh === 'NỮ' || gioiTinh === 'NU') return 'Nữ';
  if (gioiTinh === 'NAM') return 'Nam';
  return gioiTinh;
}

// ── Tính tuổi theo ngày sinh (dùng chung cho nhiều tab) ───────
/**
 * Tính tuổi (năm) từ ngày sinh dạng dd/mm/yyyy hoặc yyyy.
 * Nếu không rõ ngày/tháng, dùng 01/01 theo quy định hộ tịch.
 * @param {string} ngaySinh
 * @returns {number|null}
 */
export function calcTuoiTuNgaySinh(ngaySinh) {
  if (!ngaySinh) return null;
  const parts = ngaySinh.split('/');
  if (parts.length < 3) {
    const yr = parseInt(ngaySinh, 10);
    return yr >= 1900 && yr <= new Date().getFullYear() ? new Date().getFullYear() - yr : null;
  }
  const [d, m, y] = parts.map(Number);
  if (!y || y < 1900) return null;
  const birth = new Date(y, (m || 1) - 1, d || 1);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const mDiff = today.getMonth() - birth.getMonth();
  if (mDiff < 0 || (mDiff === 0 && today.getDate() < birth.getDate())) age--;
  return age >= 0 ? age : null;
}

/**
 * Tính tuổi theo tháng từ ngày sinh dạng dd/mm/yyyy.
 * @param {string} ngaySinh
 * @returns {number|null}
 */
export function calcTuoiThang(ngaySinh) {
  if (!ngaySinh) return null;
  const parts = ngaySinh.split('/');
  const y = parseInt(parts.length >= 3 ? parts[2] : parts[0], 10);
  const m = parseInt(parts.length >= 2 ? parts[1] : '1', 10);
  const d = parseInt(parts.length >= 3 ? parts[0] : '1', 10);
  if (!y || y < 1900) return null;
  const birth = new Date(y, (m || 1) - 1, d || 1);
  const today = new Date();
  return (today.getFullYear() - birth.getFullYear()) * 12 + (today.getMonth() - birth.getMonth());
}
