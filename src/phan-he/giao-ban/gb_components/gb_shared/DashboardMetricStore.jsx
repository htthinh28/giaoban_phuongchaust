import { layDuLieu, luuDuLieu } from './TienIchLuuTru.jsx';

export const DASHBOARD_METRIC_KEY = {
  // --- 9 Chỉ số quan trọng (KPIs) ---
  TONG_LUOT_KHAM_NGOAI_TRU: 'tong_luot_kham_ngoai_tru',
  TONG_LUOT_PHAU_THUAT: 'tong_luot_phau_thuat',
  TONG_LUOT_NHAP_VIEN: 'tong_luot_nhap_vien',
  TONG_BENH_NHAN_NOI_TRU: 'tong_benh_nhan_noi_tru',
  TONG_CA_BENH_THEO_DOI: 'tong_ca_benh_theo_doi',
  TONG_CA_PHAU_THUAT: 'tong_ca_phau_thuat',
  TONG_CA_NOI_SOI_TIEU_HOA: 'tong_ca_noi_soi_tieu_hoa',
  TONG_GOI_SANH: 'tong_goi_sanh',
  TONG_GOI_KHAM: 'tong_goi_kham',

  // --- Chi tiết khối lâm sàng ---
  KHOA_KHAM: 'khoa_kham',
  NOI_TRU_DA_KHOA: 'noi_tru_da_khoa',
  NOI_TRU_NHI: 'noi_tru_nhi',
  SO_SINH: 'so_sinh',
  SAN: 'san',
  CAP_CUU_SAN: 'cap_cuu_san',
  GAY_ME_HOI_SUC: 'gay_me_hoi_suc',
  XET_NGHIEM_TONG_MAU: 'xet_nghiem_tong_mau',
  CHAN_DOAN_HINH_ANH_TONG_CA: 'chan_doan_hinh_anh_tong_ca',
  DUOC_TONG_LUOT_CAP_PHAT: 'duoc_tong_luot_cap_phat',
  DINH_DUONG_TONG_SUAT_AN: 'dinh_duong_tong_suat_an',

  // Alias legacy tận dụng lại key hiện hành (tránh vỡ mapping cũ)
  KHOA_KHAM_LUOT_KHAM_NGOAI_TRU: 'khoa_kham',
  NOI_TRU_DA_KHOA_BN_HIEN_DIEN: 'noi_tru_da_khoa',
  NOI_TRU_NHI_BN_HIEN_DIEN: 'noi_tru_nhi',
  SO_SINH_BN_HIEN_DIEN: 'so_sinh',
  SAN_NOI_TRU_BN_HIEN_DIEN: 'san',
  CAP_CUU_SAN_LUOT_CAP_CUU: 'cap_cuu_san',
  GAY_ME_HOI_SUC_TONG_PT: 'gay_me_hoi_suc',

  // --- Chi tiết CSKH ---
  GOI_SANH_CSKH: 'goi_sanh_cskh',
  GOI_KHAM_CSKH: 'goi_kham_cskh',
};

export const DASHBOARD_METRIC_ROWS = [
  // --- 9 Chỉ số quan trọng (KPIs) ---
  { key: DASHBOARD_METRIC_KEY.TONG_LUOT_KHAM_NGOAI_TRU, label: 'Tổng lượt khám ngoại trú' },
  { key: DASHBOARD_METRIC_KEY.TONG_LUOT_PHAU_THUAT, label: 'Tổng lượt phẫu thuật' },
  { key: DASHBOARD_METRIC_KEY.TONG_LUOT_NHAP_VIEN, label: 'Tổng lượt nhập viện' },
  { key: DASHBOARD_METRIC_KEY.TONG_BENH_NHAN_NOI_TRU, label: 'Tổng bệnh nhân nội trú' },
  { key: DASHBOARD_METRIC_KEY.TONG_CA_BENH_THEO_DOI, label: 'Tổng ca bệnh nặng (SBAR / theo dõi)' },
  { key: DASHBOARD_METRIC_KEY.TONG_CA_PHAU_THUAT, label: 'Tổng ca phẫu thuật' },
  { key: DASHBOARD_METRIC_KEY.TONG_CA_NOI_SOI_TIEU_HOA, label: 'Tổng số ca nội soi tiêu hóa' },
  { key: DASHBOARD_METRIC_KEY.TONG_GOI_SANH, label: 'Tổng gói sanh' },
  { key: DASHBOARD_METRIC_KEY.TONG_GOI_KHAM, label: 'Tổng gói khám' },

  // --- Chi tiết khối lâm sàng ---
  { isHeader: true, label: 'CHI TIẾT KHỐI CHUYÊN MÔN' },
  { key: DASHBOARD_METRIC_KEY.KHOA_KHAM_LUOT_KHAM_NGOAI_TRU, label: 'Khoa khám (Lượt khám)' },
  { key: DASHBOARD_METRIC_KEY.NOI_TRU_DA_KHOA_BN_HIEN_DIEN, label: 'Nội trú đa khoa (BN hiện diện)' },
  { key: DASHBOARD_METRIC_KEY.NOI_TRU_NHI_BN_HIEN_DIEN, label: 'Nội trú nhi (BN hiện diện)' },
  { key: DASHBOARD_METRIC_KEY.SO_SINH_BN_HIEN_DIEN, label: 'Sơ sinh (BN hiện diện)' },
  { key: DASHBOARD_METRIC_KEY.SAN_NOI_TRU_BN_HIEN_DIEN, label: 'Sản nội trú (BN hiện diện)' },
  { key: DASHBOARD_METRIC_KEY.CAP_CUU_SAN_LUOT_CAP_CUU, label: 'Cấp cứu sản (Lượt cấp cứu)' },
  { key: DASHBOARD_METRIC_KEY.GAY_ME_HOI_SUC_TONG_PT, label: 'Gây mê hồi sức (Tổng PT)' },
  { key: DASHBOARD_METRIC_KEY.XET_NGHIEM_TONG_MAU, label: 'Xét nghiệm (Tổng mẫu)' },
  { key: DASHBOARD_METRIC_KEY.CHAN_DOAN_HINH_ANH_TONG_CA, label: 'CĐHA (Tổng ca)' },
  { key: DASHBOARD_METRIC_KEY.DUOC_TONG_LUOT_CAP_PHAT, label: 'Dược (Tổng lượt cấp phát)' },
  { key: DASHBOARD_METRIC_KEY.DINH_DUONG_TONG_SUAT_AN, label: 'Dinh dưỡng (Tổng suất ăn)' },

  // --- Chi tiết CSKH ---
  { isHeader: true, label: 'CHI TIẾT KHỐI HỖ TRỢ' },
  { key: DASHBOARD_METRIC_KEY.GOI_SANH_CSKH, label: 'Gói sanh (CSKH)' },
  { key: DASHBOARD_METRIC_KEY.GOI_KHAM_CSKH, label: 'Gói khám (CSKH)' },
];

const STORAGE_KEY = 'GB_DASHBOARD_METRIC_HISTORY_V1';
const DAY_MS = 24 * 60 * 60 * 1000;

const emptyStore = () => ({ byDate: {} });

const toNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const pad2 = (value) => String(value).padStart(2, '0');

export const toDateKey = (date = new Date()) =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

const addDays = (date, delta) => {
  const cloned = new Date(date);
  cloned.setDate(cloned.getDate() + delta);
  return cloned;
};

const startOfWeekMonday = (date) => {
  const cloned = new Date(date);
  const mondayOffset = (cloned.getDay() + 6) % 7;
  cloned.setHours(0, 0, 0, 0);
  cloned.setDate(cloned.getDate() - mondayOffset);
  return cloned;
};

const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);
const endOfMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0);
const startOfYear = (date) => new Date(date.getFullYear(), 0, 1);
const endOfYear = (date) => new Date(date.getFullYear(), 11, 31);

const clampDate = (date, minDate, maxDate) => {
  if (date < minDate) return minDate;
  if (date > maxDate) return maxDate;
  return date;
};

const daySpanInclusive = (startDate, endDate) => {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  return Math.floor((end - start) / DAY_MS) + 1;
};

const sanitizeStore = (raw) => {
  if (!raw || typeof raw !== 'object') return emptyStore();
  if (!raw.byDate || typeof raw.byDate !== 'object') return emptyStore();
  return raw;
};

export const readMetricStore = async () => {
  const raw = await layDuLieu(STORAGE_KEY, emptyStore());
  return sanitizeStore(raw);
};

const saveMetricStore = async (store) => {
  await luuDuLieu(STORAGE_KEY, store);
};

export const saveDashboardMetricsForDate = async (metrics = {}, date = new Date()) => {
  const store = await readMetricStore();
  const dateKey = toDateKey(date);
  const current = store.byDate?.[dateKey] || {};
  const next = { ...current };

  Object.entries(metrics).forEach(([key, value]) => {
    next[key] = toNumber(value);
  });

  const updatedStore = {
    ...store,
    byDate: {
      ...(store.byDate || {}),
      [dateKey]: next,
    },
  };

  await saveMetricStore(updatedStore);
  return updatedStore;
};

export const saveDashboardMetricForDate = async (metricKey, value, date = new Date()) => {
  return saveDashboardMetricsForDate({ [metricKey]: value }, date);
};

const getMetricAtDate = (store, metricKey, date) => {
  const dateKey = toDateKey(date);
  return toNumber(store?.byDate?.[dateKey]?.[metricKey]);
};

const sumMetricInRange = (store, metricKey, startDate, endDate) => {
  let cursor = new Date(startDate);
  cursor.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);

  let sum = 0;
  while (cursor <= end) {
    sum += getMetricAtDate(store, metricKey, cursor);
    cursor = addDays(cursor, 1);
  }
  return sum;
};

const avgLastDays = (store, metricKey, baseDate, days) => {
  if (days <= 0) return 0;
  let sum = 0;
  for (let i = 0; i < days; i += 1) {
    sum += getMetricAtDate(store, metricKey, addDays(baseDate, -i));
  }
  return sum / days;
};

const formatCompare = (currentValue, previousValue) => {
  const current = toNumber(currentValue);
  const previous = toNumber(previousValue);

  if (previous === 0) {
    if (current === 0) return '0%';
    return 'Mới';
  }

  const delta = ((current - previous) / Math.abs(previous)) * 100;
  const rounded = Math.round(delta * 10) / 10;
  return `${rounded > 0 ? '+' : ''}${rounded}%`;
};

const metricsForKey = (store, metricKey, date = new Date()) => {
  const today = new Date(date);
  today.setHours(0, 0, 0, 0);
  const yesterday = addDays(today, -1);

  const weekStart = startOfWeekMonday(today);
  const weekDays = daySpanInclusive(weekStart, today);
  const prevWeekStart = addDays(weekStart, -7);
  const prevWeekEnd = addDays(prevWeekStart, weekDays - 1);

  const monthStart = startOfMonth(today);
  const monthDays = daySpanInclusive(monthStart, today);
  const prevMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const prevMonthStart = startOfMonth(prevMonthDate);
  const prevMonthEnd = clampDate(addDays(prevMonthStart, monthDays - 1), prevMonthStart, endOfMonth(prevMonthDate));

  const yearStart = startOfYear(today);
  const yearDays = daySpanInclusive(yearStart, today);
  const prevYearDate = new Date(today.getFullYear() - 1, 0, 1);
  const prevYearStart = startOfYear(prevYearDate);
  const prevYearEnd = clampDate(addDays(prevYearStart, yearDays - 1), prevYearStart, endOfYear(prevYearDate));

  const weekSum = sumMetricInRange(store, metricKey, weekStart, today);
  const monthSum = sumMetricInRange(store, metricKey, monthStart, today);
  const yearSum = sumMetricInRange(store, metricKey, yearStart, today);

  const prevWeekSum = sumMetricInRange(store, metricKey, prevWeekStart, prevWeekEnd);
  const prevMonthSum = sumMetricInRange(store, metricKey, prevMonthStart, prevMonthEnd);
  const prevYearSum = sumMetricInRange(store, metricKey, prevYearStart, prevYearEnd);

  return {
    today: getMetricAtDate(store, metricKey, today),
    yesterday: getMetricAtDate(store, metricKey, yesterday),
    avg3Days: avgLastDays(store, metricKey, today, 3),
    weekSum,
    monthSum,
    yearSum,
    compareWeek: formatCompare(weekSum, prevWeekSum),
    compareMonth: formatCompare(monthSum, prevMonthSum),
    compareYear: formatCompare(yearSum, prevYearSum),
  };
};

export const getDashboardRowsFromStore = (store, date = new Date()) => {
  return DASHBOARD_METRIC_ROWS.map((row) => {
    if (row.isHeader) return { ...row };
    return {
      ...row,
      ...metricsForKey(store, row.key, date),
    };
  });
};

