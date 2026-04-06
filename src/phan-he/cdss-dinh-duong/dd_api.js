// ================================================================
// FILE: dd_api.js
// API FIRESTORE — MODULE DINH DƯỠNG LÂM SÀNG
// ================================================================

import { layDanhMuc, luuDuLieu } from '../../api/truy-van-du-lieu';
import { DB_COLLECTIONS } from './dd_hang_so';

// ── SÀNG LỌC ────────────────────────────────────────────────────
export const luuKetQuaSangLoc = (data) =>
  luuDuLieu(DB_COLLECTIONS.SANG_LOC, data, data.id || null);

export const layDanhSachSangLoc = () =>
  layDanhMuc(DB_COLLECTIONS.SANG_LOC);

// ── CHỈ ĐỊNH DINH DƯỠNG (NCP) ────────────────────────────────────
export const luuChiDinhNCP = (data) =>
  luuDuLieu(DB_COLLECTIONS.CHI_DINH_NCP, data, data.id || null);

export const layDanhSachNCP = () =>
  layDanhMuc(DB_COLLECTIONS.CHI_DINH_NCP);

// ── KẾ HOẠCH THỰC ĐƠN TUẦN ──────────────────────────────────────
export const luuKeHoachThucDon = (data) =>
  luuDuLieu(DB_COLLECTIONS.KE_HOACH_THUC_DON, data, data.id || null);

export const layKeHoachThucDon = () =>
  layDanhMuc(DB_COLLECTIONS.KE_HOACH_THUC_DON);

// ── XUẤT ĂN NGÀY ─────────────────────────────────────────────────
export const luuXuatAn = (data) =>
  luuDuLieu(DB_COLLECTIONS.XUAT_AN, data, data.id || null);

export const layDanhSachXuatAn = () =>
  layDanhMuc(DB_COLLECTIONS.XUAT_AN);

// ── BIÊN BẢN AN TOÀN THỰC PHẨM ──────────────────────────────────
export const luuBienBanAnToan = (data) =>
  luuDuLieu(DB_COLLECTIONS.AN_TOAN_THUC_PHAM, data, data.id || null);

export const layDanhSachAnToan = () =>
  layDanhMuc(DB_COLLECTIONS.AN_TOAN_THUC_PHAM);

// ── HỘI CHẨN DINH DƯỠNG ─────────────────────────────────────────
export const luuYeuCauHoiChan = (data) =>
  luuDuLieu(DB_COLLECTIONS.HOI_CHAN, data, data.id || null);

export const layDanhSachHoiChan = () =>
  layDanhMuc(DB_COLLECTIONS.HOI_CHAN);

// ── QUẢN LÝ HOẠT ĐỘNG DINH DƯỠNG BỆNH VIỆN ────────────────────
export const luuHoatDongDinhDuong = (data) =>
  luuDuLieu(DB_COLLECTIONS.HOAT_DONG_DINH_DUONG, data, data.id || null);

export const layDanhSachHoatDongDinhDuong = () =>
  layDanhMuc(DB_COLLECTIONS.HOAT_DONG_DINH_DUONG);

export const luuBaoCaoChatLuongDinhDuong = (data) =>
  luuDuLieu(DB_COLLECTIONS.BAO_CAO_CHAT_LUONG_DINH_DUONG, data, data.id || null);

export const layDanhSachBaoCaoChatLuongDinhDuong = () =>
  layDanhMuc(DB_COLLECTIONS.BAO_CAO_CHAT_LUONG_DINH_DUONG);

const chuanHoaText = (text = '') =>
  (text || '')
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const layTimestamp = (value, endOfDay = false) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  if (endOfDay) date.setHours(23, 59, 59, 999);
  else date.setHours(0, 0, 0, 0);
  return date.getTime();
};

const layThoiGianBanGhi = (record, keys = []) => {
  const matchKey = keys.find((key) => record?.[key]);
  if (!matchKey) return null;
  const date = new Date(record[matchKey]);
  return Number.isNaN(date.getTime()) ? null : date.getTime();
};

const trongKhoangThoiGian = (recordTime, fromMs, toMs) => {
  if (!recordTime) return false;
  if (fromMs && recordTime < fromMs) return false;
  if (toMs && recordTime > toMs) return false;
  return true;
};

const round1 = (value) => (value === null || value === undefined || Number.isNaN(value) ? null : Math.round(value * 10) / 10);

const percent = (numerator, denominator) => {
  if (!denominator) return null;
  return round1((numerator / denominator) * 100);
};

const parseNumeric = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const normalized = String(value).replace(',', '.').trim();
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : null;
};

const danhGiaTrangThai = (value, target, critical = false) => {
  if (value === null || value === undefined) return 'missing';
  if (value >= target) return 'good';
  if (value >= target - (critical ? 5 : 7)) return 'warning';
  return 'danger';
};

const coHaiDinhDanh = (record = {}) => Boolean(
  (record.maBN && record.tenBN) || (record.tenBN && (record.ngaySinh || record.soCCCD)),
);

const taoMaNguoiBenh = (record = {}) => {
  if (record.maBN) return `MABN:${String(record.maBN).trim().toUpperCase()}`;
  if (record.soCCCD) return `CCCD:${String(record.soCCCD).replace(/\D/g, '')}`;
  const ten = chuanHoaText(record.tenBN || '').trim();
  const ngaySinh = String(record.ngaySinh || '').trim();
  if (ten && ngaySinh) return `TEN:${ten}|NS:${ngaySinh}`;
  if (ten) return `TEN:${ten}|KP:${chuanHoaText(record.khoaPhong || '')}`;
  return null;
};

const xacDinhLoaiTiepNhan = (record = {}) => {
  const explicit = chuanHoaText(record.loaiTiepNhan || '');
  if (explicit.includes('noi')) return 'NOI_TRU';
  if (explicit.includes('ngoai')) return 'NGOAI_TRU';

  const loaiNhi = chuanHoaText(record.loaiNhi || '');
  if (loaiNhi.includes('noi')) return 'NOI_TRU';
  if (loaiNhi.includes('ngoai')) return 'NGOAI_TRU';

  if (record.thoiGianNhapVien) return 'NOI_TRU';

  const congCu = chuanHoaText(record.congCu || '');
  if (congCu.includes('nrs')) return 'NOI_TRU';

  return 'NGOAI_TRU';
};

const xacDinhBanGhiDanhGiaDinhDuong = (record = {}) => Boolean(
  record.tongNhuCauNangLuong
  || (Array.isArray(record.keHoachCanThiepChiTiet) && record.keHoachCanThiepChiTiet.length > 0)
  || record.macro
  || record.tdee
  || record.bmr,
);

const taoMapNguoiBenhMoiNhat = (records = [], timeKeys = []) => records.reduce((acc, record) => {
  const patientKey = taoMaNguoiBenh(record);
  if (!patientKey) return acc;
  const recordTime = layThoiGianBanGhi(record, timeKeys) || 0;
  if (!acc[patientKey] || recordTime >= acc[patientKey].__recordTime) {
    acc[patientKey] = { ...record, __patientKey: patientKey, __recordTime: recordTime };
  }
  return acc;
}, {});

const demTheoLoaiTiepNhan = (records = []) => ({
  tong: records.length,
  noiTru: records.filter((item) => item.loaiTiepNhan === 'NOI_TRU').length,
  ngoaiTru: records.filter((item) => item.loaiTiepNhan === 'NGOAI_TRU').length,
});

const laNguyCoCao = (record = {}) => {
  const source = [record?.ketQua?.nguy_co, record?.ketQua?.muc, record?.ketQua?.hanh_dong, record?.ketQua?.trangThai]
    .filter(Boolean)
    .join(' ');
  const text = chuanHoaText(source);
  return text.includes('muc cao') || text.includes('nguy co cao') || text.includes('suy dinh duong');
};

const hasNcpComplete = (record = {}) => Boolean(
  record.maCheDoAn
  && record.tenCheDoAn
  && record.tongNhuCauNangLuong
  && Array.isArray(record.keHoachCanThiepChiTiet)
  && record.keHoachCanThiepChiTiet.length > 0,
);

const hasFoodSafetyPass = (record = {}) => {
  const ketQua = chuanHoaText(record?.bienBan?.ket_qua || '');
  return !record?.canh_bao_nhiet_do && (ketQua === '' || ketQua === 'dat');
};

const taoMetric = ({ id, label, numerator, denominator, target, critical = false, unit = '%', note = '' }) => {
  const value = percent(numerator, denominator);
  return {
    id,
    label,
    numerator,
    denominator,
    value,
    target,
    critical,
    unit,
    note,
    status: danhGiaTrangThai(value, target, critical),
  };
};

export const tongHopChatLuongDinhDuong = async ({ tuNgay = '', denNgay = '' } = {}) => {
  const fromMs = layTimestamp(tuNgay, false);
  const toMs = layTimestamp(denNgay, true);

  const [sangLocRaw, ncpRaw, hoiChanRaw, xuatAnRaw, anToanRaw, hoatDongRaw] = await Promise.all([
    layDanhMuc(DB_COLLECTIONS.SANG_LOC),
    layDanhMuc(DB_COLLECTIONS.CHI_DINH_NCP),
    layDanhMuc(DB_COLLECTIONS.HOI_CHAN),
    layDanhMuc(DB_COLLECTIONS.XUAT_AN),
    layDanhMuc(DB_COLLECTIONS.AN_TOAN_THUC_PHAM),
    layDanhMuc(DB_COLLECTIONS.HOAT_DONG_DINH_DUONG),
  ]);

  const sangLoc = (sangLocRaw || []).filter((item) => trongKhoangThoiGian(layThoiGianBanGhi(item, ['thoiGianSangLoc']), fromMs, toMs));
  const ncp = (ncpRaw || []).filter((item) => trongKhoangThoiGian(layThoiGianBanGhi(item, ['thoiGianChiDinh']), fromMs, toMs));
  const hoiChan = (hoiChanRaw || []).filter((item) => trongKhoangThoiGian(layThoiGianBanGhi(item, ['thoiGian']), fromMs, toMs));
  const xuatAn = (xuatAnRaw || []).filter((item) => trongKhoangThoiGian(layThoiGianBanGhi(item, ['thoiGian', 'ngay']), fromMs, toMs));
  const anToan = (anToanRaw || []).filter((item) => trongKhoangThoiGian(layThoiGianBanGhi(item, ['thoiGian']) || layThoiGianBanGhi(item?.bienBan || {}, ['ngay']), fromMs, toMs));
  const hoatDong = (hoatDongRaw || []).filter((item) => trongKhoangThoiGian(layThoiGianBanGhi(item, ['thoiGian', 'ngayBaoCao']), fromMs, toMs));

  const sangLoc24hNumerator = sangLoc.filter((item) => {
    const thoiGianSangLoc = layThoiGianBanGhi(item, ['thoiGianSangLoc']);
    const thoiGianNhapVien = layThoiGianBanGhi(item, ['thoiGianNhapVien']);
    if (!thoiGianSangLoc || !thoiGianNhapVien) return false;
    return thoiGianSangLoc - thoiGianNhapVien <= 24 * 60 * 60 * 1000;
  }).length;

  const sangLocNguyCoCao = sangLoc.filter(laNguyCoCao);
  const hoiChan24hNumerator = sangLocNguyCoCao.filter((item) => {
    const mocSangLoc = layThoiGianBanGhi(item, ['thoiGianSangLoc']);
    return hoiChan.some((hc) => {
      if (!item.maBN || item.maBN !== hc.maBN) return false;
      const mocHoiChan = layThoiGianBanGhi(hc, ['thoiGian']);
      return mocSangLoc && mocHoiChan && mocHoiChan >= mocSangLoc && mocHoiChan - mocSangLoc <= 24 * 60 * 60 * 1000;
    });
  }).length;

  const danhGiaLaiNumerator = sangLocNguyCoCao.filter((item) => {
    const mocSangLoc = layThoiGianBanGhi(item, ['thoiGianSangLoc']);
    return [...sangLoc, ...ncp].some((record) => {
      if (!item.maBN || item.maBN !== record.maBN || item === record) return false;
      const mocTheoDoi = layThoiGianBanGhi(record, ['thoiGianSangLoc', 'thoiGianChiDinh']);
      return mocSangLoc && mocTheoDoi && mocTheoDoi > mocSangLoc && mocTheoDoi - mocSangLoc <= 7 * 24 * 60 * 60 * 1000;
    });
  }).length;

  const ncpCompleteCount = ncp.filter(hasNcpComplete).length;
  const dietCodeCount = ncp.filter((item) => item.maCheDoAn && item.tenCheDoAn).length;

  const recordsCanId = [...sangLoc, ...ncp];
  const patientIdCount = recordsCanId.filter(coHaiDinhDanh).length;
  const foodSafetyPassCount = anToan.filter(hasFoodSafetyPass).length;

  const avgFromHoatDong = (key) => {
    const values = hoatDong.map((item) => parseNumeric(item[key])).filter((value) => value !== null);
    if (values.length === 0) return null;
    return round1(values.reduce((sum, value) => sum + value, 0) / values.length);
  };

  const mealOnTimeAvg = avgFromHoatDong('tyLeCapPhatDungGio');
  const satisfactionAvg = avgFromHoatDong('tyLeHaiLong');
  const trainingAvg = avgFromHoatDong('tyLeDaoTao');

  const capaRelevant = hoatDong.filter((item) => item.viPham || item.hanhDongKhacPhuc || item.mucDoRuiRo === 'Nguy cơ cao');
  const capaClosed = capaRelevant.filter((item) => item.hanhDongKhacPhuc && item.nguoiPhuTrachKhacPhuc && item.hanHoanThanh).length;
  const latestHoatDong = [...hoatDong].sort((a, b) => new Date(b.thoiGian || 0) - new Date(a.thoiGian || 0))[0] || null;

  const metrics = {
    screening24h: taoMetric({
      id: 'screening24h',
      label: 'Sàng lọc dinh dưỡng trong 24 giờ',
      numerator: sangLoc24hNumerator,
      denominator: sangLoc.length,
      target: 95,
      critical: true,
      note: 'TT 18/2020/TT-BYT và theo dõi ban đầu người bệnh nội trú.',
    }),
    highRiskConsult24h: taoMetric({
      id: 'highRiskConsult24h',
      label: 'Hội chẩn dinh dưỡng trong 24 giờ với ca nguy cơ cao',
      numerator: hoiChan24hNumerator,
      denominator: sangLocNguyCoCao.length,
      target: 90,
      critical: true,
      note: 'BYT và phối hợp liên chuyên khoa cho ca nguy cơ cao.',
    }),
    reassessmentHighRisk: taoMetric({
      id: 'reassessmentHighRisk',
      label: 'Đánh giá lại người bệnh nguy cơ cao đúng chu kỳ',
      numerator: danhGiaLaiNumerator,
      denominator: sangLocNguyCoCao.length,
      target: 90,
      critical: true,
      note: 'Theo dõi đáp ứng và cập nhật kế hoạch dinh dưỡng.',
    }),
    ncpCompleteness: taoMetric({
      id: 'ncpCompleteness',
      label: 'Hồ sơ NCP đầy đủ căn cứ và kế hoạch can thiệp',
      numerator: ncpCompleteCount,
      denominator: ncp.length,
      target: 90,
      critical: true,
      note: 'Phải có nhu cầu, mã chế độ ăn và kế hoạch can thiệp.',
    }),
    dietCodeCompliance: taoMetric({
      id: 'dietCodeCompliance',
      label: 'Chỉ định đúng mã chế độ ăn BYT/4930',
      numerator: dietCodeCount,
      denominator: ncp.length,
      target: 95,
      critical: true,
      note: 'Chuẩn hóa giữa lâm sàng, tiết chế và nhà bếp.',
    }),
    patientIdentification: taoMetric({
      id: 'patientIdentification',
      label: 'Định danh người bệnh bằng tối thiểu 2 yếu tố',
      numerator: patientIdCount,
      denominator: recordsCanId.length,
      target: 98,
      critical: true,
      note: 'JCI IPSG và an toàn người bệnh.',
    }),
    foodSafetyCompliance: taoMetric({
      id: 'foodSafetyCompliance',
      label: 'Biên bản ATTP đạt yêu cầu và không cảnh báo nhiệt độ',
      numerator: foodSafetyPassCount,
      denominator: anToan.length,
      target: 100,
      critical: true,
      note: 'Kiểm thực ba bước, lưu mẫu, kiểm soát nhiệt độ.',
    }),
    mealDeliveryOnTime: {
      id: 'mealDeliveryOnTime',
      label: 'Suất ăn cấp phát đúng giờ',
      numerator: null,
      denominator: null,
      value: mealOnTimeAvg,
      target: 98,
      critical: false,
      unit: '%',
      note: 'Theo báo cáo vận hành dinh dưỡng.',
      status: danhGiaTrangThai(mealOnTimeAvg, 98, false),
    },
    patientSatisfaction: {
      id: 'patientSatisfaction',
      label: 'Hài lòng người bệnh/người nhà',
      numerator: null,
      denominator: null,
      value: satisfactionAvg,
      target: 90,
      critical: false,
      unit: '%',
      note: 'Theo phiếu khảo sát và báo cáo tháng/quý.',
      status: danhGiaTrangThai(satisfactionAvg, 90, false),
    },
    staffTraining: {
      id: 'staffTraining',
      label: 'Nhân viên được đào tạo cập nhật',
      numerator: null,
      denominator: null,
      value: trainingAvg,
      target: 95,
      critical: false,
      unit: '%',
      note: 'Đào tạo an toàn thực phẩm và dinh dưỡng lâm sàng.',
      status: danhGiaTrangThai(trainingAvg, 95, false),
    },
    capaClosure: taoMetric({
      id: 'capaClosure',
      label: 'Điểm chưa đạt có CAPA, người phụ trách và hạn hoàn thành',
      numerator: capaClosed,
      denominator: capaRelevant.length,
      target: 100,
      critical: true,
      note: 'Theo dõi cải tiến liên tục và đóng vòng phản hồi.',
    }),
  };

  const metricList = Object.values(metrics);
  const scored = metricList.filter((item) => item.value !== null);
  const overallScore = scored.length === 0
    ? null
    : round1(scored.reduce((sum, item) => {
        if (item.status === 'good') return sum + 100;
        if (item.status === 'warning') return sum + 75;
        return sum + 45;
      }, 0) / scored.length);

  const hasCriticalDanger = metricList.some((item) => item.critical && item.status === 'danger');
  const mucDoTongThe = hasCriticalDanger || (overallScore !== null && overallScore < 75)
    ? { nhan: 'Nguy cơ cao', tone: 'danger' }
    : overallScore !== null && overallScore < 90
      ? { nhan: 'Cần cải tiến', tone: 'warning' }
      : { nhan: 'Đạt định hướng chất lượng', tone: 'good' };

  const evidence = {
    policyApproved: latestHoatDong?.checklist?.QC_PHE_DUYET ?? null,
    sopUpdated: latestHoatDong?.checklist?.SOP_CAP_NHAT ?? null,
    roleAssigned: latestHoatDong?.checklist?.PHAN_CONG ?? null,
    capaManaged: latestHoatDong?.checklist?.CAPA ?? null,
    incidentResponse: latestHoatDong?.checklist?.BAO_CAO_SU_CO ?? null,
  };

  const recommendations = metricList
    .filter((item) => item.status !== 'good')
    .map((item) => {
      const current = item.value === null ? 'chưa có dữ liệu' : `${item.value}${item.unit}`;
      return `${item.label}: hiện ${current}, mục tiêu ≥ ${item.target}${item.unit}. ${item.note}`;
    });

  if (evidence.policyApproved === false) recommendations.push('Quy chế/quy định hoạt động dinh dưỡng chưa được xác nhận còn hiệu lực. Cần rà soát, phê duyệt và cập nhật mã kiểm soát tài liệu.');
  if (evidence.sopUpdated === false) recommendations.push('Quy trình sàng lọc, hội chẩn, cấp phát suất ăn chưa được rà soát/cập nhật. Cần tái ban hành SOP và kế hoạch giám sát.');
  if (evidence.roleAssigned === false) recommendations.push('Phân công trách nhiệm giữa lâm sàng, tiết chế, điều dưỡng, nhà bếp chưa rõ. Cần chuẩn hóa ma trận trách nhiệm RACI.');

  return {
    tuNgay,
    denNgay,
    generatedAt: new Date().toISOString(),
    overallScore,
    mucDoTongThe,
    metrics,
    evidence,
    recommendations,
    counts: {
      soBanGhiSangLoc: sangLoc.length,
      soCaNguyCoCao: sangLocNguyCoCao.length,
      soBanGhiNcp: ncp.length,
      soHoiChan: hoiChan.length,
      soPhieuXuatAn: xuatAn.length,
      tongSuatAn: xuatAn.reduce((sum, item) => sum + (Number(item.tongSuat) || 0), 0),
      soBienBanAnToan: anToan.length,
      soBaoCaoHoatDong: hoatDong.length,
      soNguoiBenh: new Set([...sangLoc, ...ncp, ...hoiChan].map((item) => item.maBN).filter(Boolean)).size,
    },
  };
};

export const tongHopDashboardTheoDoiDinhDuong = async ({ tuNgay = '', denNgay = '' } = {}) => {
  const fromMs = layTimestamp(tuNgay, false);
  const toMs = layTimestamp(denNgay, true);

  const [sangLocRaw, ncpRaw, xuatAnRaw] = await Promise.all([
    layDanhSachSangLoc(),
    layDanhSachNCP(),
    layDanhSachXuatAn(),
  ]);

  const sangLoc = (sangLocRaw || []).filter((item) =>
    trongKhoangThoiGian(layThoiGianBanGhi(item, ['thoiGianSangLoc']), fromMs, toMs),
  );
  const ncp = (ncpRaw || []).filter((item) =>
    trongKhoangThoiGian(layThoiGianBanGhi(item, ['thoiGianChiDinh']), fromMs, toMs),
  );
  const xuatAn = (xuatAnRaw || []).filter((item) =>
    trongKhoangThoiGian(layThoiGianBanGhi(item, ['thoiGian', 'ngay']), fromMs, toMs),
  );

  const sangLocMap = taoMapNguoiBenhMoiNhat(sangLoc, ['thoiGianSangLoc']);
  const screeningPatients = Object.values(sangLocMap).map((record) => ({
    ...record,
    loaiTiepNhan: xacDinhLoaiTiepNhan(record),
  }));

  const screeningMetaMap = screeningPatients.reduce((acc, record) => {
    acc[record.__patientKey] = record;
    return acc;
  }, {});

  const ncpMap = taoMapNguoiBenhMoiNhat(ncp, ['thoiGianChiDinh']);
  const ncpPatients = Object.values(ncpMap).map((record) => {
    const matchedScreening = screeningMetaMap[record.__patientKey];
    return {
      ...record,
      loaiTiepNhan: matchedScreening?.loaiTiepNhan || xacDinhLoaiTiepNhan(record),
      khoaPhong: record.khoaPhong || matchedScreening?.khoaPhong || 'Chưa rõ khoa',
      tenBN: record.tenBN || matchedScreening?.tenBN || 'Chưa rõ người bệnh',
    };
  });

  const assessedPatients = ncpPatients.filter(xacDinhBanGhiDanhGiaDinhDuong);
  const menuPatients = ncpPatients.filter((record) => record.maCheDoAn && record.tenCheDoAn);

  const menuPatientKeys = new Set(menuPatients.map((item) => item.__patientKey));
  const assessedKeys = new Set(assessedPatients.map((item) => item.__patientKey));

  const khoaMap = {};
  screeningPatients.forEach((record) => {
    const khoaKey = (record.khoaPhong || 'Chưa rõ khoa').trim();
    if (!khoaMap[khoaKey]) {
      khoaMap[khoaKey] = { khoaPhong: khoaKey, sangLoc: 0, danhGia: 0, capThucDon: 0 };
    }
    khoaMap[khoaKey].sangLoc += 1;
    if (assessedKeys.has(record.__patientKey)) khoaMap[khoaKey].danhGia += 1;
    if (menuPatientKeys.has(record.__patientKey)) khoaMap[khoaKey].capThucDon += 1;
  });
  menuPatients.forEach((record) => {
    const khoaKey = (record.khoaPhong || 'Chưa rõ khoa').trim();
    if (!khoaMap[khoaKey]) {
      khoaMap[khoaKey] = { khoaPhong: khoaKey, sangLoc: 0, danhGia: 0, capThucDon: 0 };
    }
  });

  const phanBoSuatAnTheoMa = {};
  const phanBoSuatAnTheoKhoa = {};
  const phanBoSuatAnTheoNguoiBenh = [];
  xuatAn.forEach((record) => {
    Object.entries(record.soLuong || {}).forEach(([ma, value]) => {
      const amount = Number(value) || 0;
      if (!amount) return;
      phanBoSuatAnTheoMa[ma] = (phanBoSuatAnTheoMa[ma] || 0) + amount;
    });

    (record.phanBoKhoa || []).forEach((item) => {
      const khoaKey = (item.khoaPhong || 'Chưa rõ khoa').trim();
      phanBoSuatAnTheoKhoa[khoaKey] = (phanBoSuatAnTheoKhoa[khoaKey] || 0) + (Number(item.soSuat) || 0);
    });

    (record.phanBoNguoiBenh || []).forEach((item) => {
      phanBoSuatAnTheoNguoiBenh.push({
        tenBN: item.tenBN || 'Chưa rõ người bệnh',
        maBN: item.maBN || '',
        khoaPhong: item.khoaPhong || 'Chưa rõ khoa',
        soSuat: Number(item.soSuat) || 0,
        ngay: record.ngay || '',
        thoiGian: record.thoiGian || '',
      });
    });
  });

  const mealBreakdown = Object.entries(phanBoSuatAnTheoMa)
    .map(([maCheDoAn, soLuong]) => ({ maCheDoAn, soLuong }))
    .sort((a, b) => b.soLuong - a.soLuong);

  const mealByDepartment = Object.entries(phanBoSuatAnTheoKhoa)
    .map(([khoaPhong, soSuat]) => ({ khoaPhong, soSuat }))
    .sort((a, b) => b.soSuat - a.soSuat);

  const mealsByPatient = phanBoSuatAnTheoNguoiBenh.sort((a, b) => {
    const deltaMeal = b.soSuat - a.soSuat;
    if (deltaMeal !== 0) return deltaMeal;
    return new Date(b.thoiGian || 0) - new Date(a.thoiGian || 0);
  });

  const tongSuatAn = xuatAn.reduce((sum, item) => sum + (Number(item.tongSuat) || 0), 0);
  const tongSuatAnDenKhoa = mealByDepartment.reduce((sum, item) => sum + item.soSuat, 0);
  const tongSuatAnDenNguoiBenh = mealsByPatient.reduce((sum, item) => sum + item.soSuat, 0);

  return {
    tuNgay,
    denNgay,
    generatedAt: new Date().toISOString(),
    tongQuan: {
      sangLoc: demTheoLoaiTiepNhan(screeningPatients),
      danhGia: demTheoLoaiTiepNhan(assessedPatients),
      capThucDon: demTheoLoaiTiepNhan(menuPatients),
      tongSuatAn,
      tongSuatAnDenKhoa,
      tongSuatAnDenNguoiBenh,
      tongPhieuXuatAn: xuatAn.length,
      tongNguoiBenhDuocCapThucDon: menuPatients.length,
      tongKhoaLamSang: Object.keys(khoaMap).length,
    },
    khoaLamSang: Object.values(khoaMap).sort((a, b) => {
      const deltaMenu = b.capThucDon - a.capThucDon;
      if (deltaMenu !== 0) return deltaMenu;
      return b.sangLoc - a.sangLoc;
    }),
    phanBoSuatAnTheoMa: mealBreakdown,
    phanBoSuatAnTheoKhoa: mealByDepartment,
    phanBoSuatAnTheoNguoiBenh: mealsByPatient,
    nguoiBenhCapThucDon: menuPatients
      .slice()
      .sort((a, b) => b.__recordTime - a.__recordTime)
      .map((item) => ({
        patientKey: item.__patientKey,
        maBN: item.maBN || '',
        tenBN: item.tenBN || '',
        khoaPhong: item.khoaPhong || 'Chưa rõ khoa',
        loaiTiepNhan: item.loaiTiepNhan,
        tenCheDoAn: item.tenCheDoAn || '',
        maCheDoAn: item.maCheDoAn || '',
        thoiGianChiDinh: item.thoiGianChiDinh || '',
      })),
  };
};

// ── GHI CHÚ BÁC SĨ (TỰ LƯU / CỘNG TÁC) ─────────────────────────
export const luuGhiChuBacSi = (data) =>
  luuDuLieu(DB_COLLECTIONS.GHI_CHU_BAC_SI, data, data.id || null);

export const layGhiChuBacSiTheoBN = async (maBN) => {
  const all = await layDanhMuc(DB_COLLECTIONS.GHI_CHU_BAC_SI);
  if (!maBN) return [];
  return all
    .filter((x) => x.maBN === maBN)
    .sort((a, b) => new Date(b.thoiGian || 0) - new Date(a.thoiGian || 0));
};

// ── TIẾP NHẬN HÀNH CHÁNH QUA HIS / QR CCCD ─────────────────────
const chuanHoaSoCCCD = (s) => (s || '').replace(/\D/g, '');

const mapDuLieuTiepNhan = (x = {}) => ({
  maBN: x.maBN || x.ma_bn || '',
  tenBN: x.tenBN || x.hoTen || x.ho_ten || '',
  ngaySinh: x.ngaySinh || x.ngay_sinh || '',
  gioiTinh: x.gioiTinh || x.gioi_tinh || 'NAM',
  soCCCD: chuanHoaSoCCCD(x.soCCCD || x.cccd || x.so_cccd || ''),
  soDienThoai: x.soDienThoai || x.so_dien_thoai || x.sdt || '',
  diaChi_phuong: x.diaChi_phuong || x.phuong || '',
  diaChi_huyen: x.diaChi_huyen || x.huyen || '',
  diaChi_tinh: x.diaChi_tinh || x.tinh || '',
  maBHYT: x.maBHYT || x.ma_bhyt || '',
  bhytTuNgay: x.bhytTuNgay || x.bhyt_tu_ngay || '',
  bhytDenNgay: x.bhytDenNgay || x.bhyt_den_ngay || '',
  noiKCBBanDau: x.noiKCBBanDau || x.noi_kcb_ban_dau || '',
  giayChuyen: x.giayChuyen || x.giay_chuyen || '',
  khoaPhong: x.khoaPhong || x.khoa_phong || '',
  bacSiChiDinh: x.bacSiChiDinh || x.bac_si_chi_dinh || '',
  lyDoKham: x.lyDoKham || x.ly_do_kham || '',
  tienSuDiUng: x.tienSuDiUng || x.tien_su_di_ung || '',
  tenNguoiThan: x.tenNguoiThan || x.ten_nguoi_than || '',
  quanHe: x.quanHe || x.quan_he || '',
  sdtNguoiThan: x.sdtNguoiThan || x.sdt_nguoi_than || '',
  mach: x.mach || '',
  nhietDo: x.nhietDo || x.nhiet_do || '',
  huyetAp: x.huyetAp || x.huyet_ap || '',
  nhipTho: x.nhipTho || x.nhip_tho || '',
  spO2: x.spO2 || x.spo2 || '',
  thoiGianNhapVien: x.thoiGianNhapVien || x.thoi_gian_nhap_vien || '',
  thoiGianTiepNhan: x.thoiGianTiepNhan || x.thoi_gian_tiep_nhan || x.updatedAt || x.createdAt || '',
  loaiTiepNhan: x.loaiTiepNhan || x.loai_tiep_nhan || xacDinhLoaiTiepNhan(x),
});

const layMocTiepNhan = (record = {}) => layThoiGianBanGhi(record, ['thoiGianTiepNhan', 'thoi_gian_tiep_nhan', 'thoiGianNhapVien', 'thoi_gian_nhap_vien', 'updatedAt', 'createdAt']) || 0;

export const layThongTinTiepNhanHIS = async ({ maBN = '', soCCCD = '' } = {}) => {
  const idBn = (maBN || '').trim().toUpperCase();
  const idCccd = chuanHoaSoCCCD(soCCCD);
  if (!idBn && !idCccd) return null;

  const all = await layDanhMuc(DB_COLLECTIONS.HIS_TIEP_NHAN);
  const item = (all || []).find((x) => {
    const matchBN = idBn && (x.maBN || x.ma_bn || '').toString().trim().toUpperCase() === idBn;
    const matchCCCD = idCccd && chuanHoaSoCCCD(x.soCCCD || x.cccd || x.so_cccd || '') === idCccd;
    return matchBN || matchCCCD;
  });
  return item ? mapDuLieuTiepNhan(item) : null;
};

export const layLichSuTiepNhanHIS = async ({ maBN = '', soCCCD = '', limit = 6 } = {}) => {
  const idBn = (maBN || '').trim().toUpperCase();
  const idCccd = chuanHoaSoCCCD(soCCCD);
  if (!idBn && !idCccd) return [];

  const all = await layDanhMuc(DB_COLLECTIONS.HIS_TIEP_NHAN);
  return (all || [])
    .filter((x) => {
      const matchBN = idBn && (x.maBN || x.ma_bn || '').toString().trim().toUpperCase() === idBn;
      const matchCCCD = idCccd && chuanHoaSoCCCD(x.soCCCD || x.cccd || x.so_cccd || '') === idCccd;
      return matchBN || matchCCCD;
    })
    .sort((left, right) => layMocTiepNhan(right) - layMocTiepNhan(left))
    .slice(0, limit)
    .map((item) => mapDuLieuTiepNhan(item));
};

export const giaiMaQRCCCD = (raw = '') => {
  const text = (raw || '').trim();
  if (!text) return null;

  try {
    const parsed = JSON.parse(text);
    return mapDuLieuTiepNhan(parsed);
  } catch {
    // Fallback cho QR dạng chuỗi key=value hoặc phân tách bằng '|'
    const normalized = text.replace(/;/g, '|');
    const parts = normalized.split('|').map((x) => x.trim()).filter(Boolean);
    const kv = {};
    parts.forEach((p) => {
      if (p.includes('=')) {
        const [k, ...rest] = p.split('=');
        kv[k.trim()] = rest.join('=').trim();
      }
    });

    if (Object.keys(kv).length > 0) return mapDuLieuTiepNhan(kv);

    const cccd = parts.find((p) => /^\d{9}$|^\d{12}$/.test(chuanHoaSoCCCD(p))) || '';
    if (!cccd) return null;
    return mapDuLieuTiepNhan({ soCCCD: cccd });
  }
};

// ── TỔNG HỢP HỒ SƠ DINH DƯỠNG THEO BỆNH NHÂN ───────────────────
export const tongHopHoSoDinhDuong = async (maBN) => {
  const [sangLoc, ncp, hoiChan, ghiChu] = await Promise.all([
    layDanhMuc(DB_COLLECTIONS.SANG_LOC),
    layDanhMuc(DB_COLLECTIONS.CHI_DINH_NCP),
    layDanhMuc(DB_COLLECTIONS.HOI_CHAN),
    layDanhMuc(DB_COLLECTIONS.GHI_CHU_BAC_SI),
  ]);

  const byPatient = (x) => (x || []).filter((item) => item.maBN === maBN);

  const dsSangLoc = byPatient(sangLoc).sort((a, b) => new Date(b.thoiGianSangLoc || 0) - new Date(a.thoiGianSangLoc || 0));
  const dsNcp = byPatient(ncp).sort((a, b) => new Date(b.thoiGianChiDinh || 0) - new Date(a.thoiGianChiDinh || 0));
  const dsHoiChan = byPatient(hoiChan).sort((a, b) => new Date(b.thoiGian || 0) - new Date(a.thoiGian || 0));
  const dsGhiChu = byPatient(ghiChu).sort((a, b) => new Date(b.thoiGian || 0) - new Date(a.thoiGian || 0));

  return {
    sangLocGanNhat: dsSangLoc[0] || null,
    ncpGanNhat: dsNcp[0] || null,
    hoiChanGanNhat: dsHoiChan[0] || null,
    ghiChuGanNhat: dsGhiChu[0] || null,
    lichSu: { dsSangLoc, dsNcp, dsHoiChan, dsGhiChu },
  };
};
