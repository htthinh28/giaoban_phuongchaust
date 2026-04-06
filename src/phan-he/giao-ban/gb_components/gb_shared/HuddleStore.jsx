import { layDuLieu, luuDuLieu } from './TienIchLuuTru.jsx';

const STORAGE_KEY = 'GB_HUDDLE_TAP_DOAN_V1';

export const HUDDLE_PILLAR_KEY = {
  CHUYEN_MON_DAO_TAO: 'chuyen_mon_dao_tao',
  AN_TOAN_CHAT_LUONG: 'an_toan_chat_luong',
  TRAI_NGHIEM_KHACH_HANG: 'trai_nghiem_khach_hang',
  NHAN_SU_XUAT_SAC: 'nhan_su_xuat_sac',
  VAN_HANH_XUAT_SAC: 'van_hanh_xuat_sac',
  DOANH_THU_TANG_TRUONG: 'doanh_thu_tang_truong',
};

export const HUDDLE_PILLARS = [
  { key: HUDDLE_PILLAR_KEY.CHUYEN_MON_DAO_TAO, title: 'Trụ cột chuyên môn và đào tạo', color: '#0F766E' },
  { key: HUDDLE_PILLAR_KEY.AN_TOAN_CHAT_LUONG, title: 'Trụ cột An toàn và Chất lượng', color: '#B91C1C' },
  { key: HUDDLE_PILLAR_KEY.TRAI_NGHIEM_KHACH_HANG, title: 'Trụ cột Trải nghiệm khách hàng xuất sắc', color: '#BE185D' },
  { key: HUDDLE_PILLAR_KEY.NHAN_SU_XUAT_SAC, title: 'Trụ cột nhân sự xuất sắc', color: '#7C3AED' },
  { key: HUDDLE_PILLAR_KEY.VAN_HANH_XUAT_SAC, title: 'Trụ cột vận hành xuất sắc', color: '#1D4ED8' },
  { key: HUDDLE_PILLAR_KEY.DOANH_THU_TANG_TRUONG, title: 'Trụ cột doanh thu và tăng trưởng', color: '#B45309' },
];

export const HUDDLE_NARRATIVE_FIELDS = {
  HIGHLIGHT: '__HUDDLE_HIGHLIGHT',
  RISK: '__HUDDLE_RISK',
  SUPPORT: '__HUDDLE_SUPPORT',
};

export const getHuddleNarrativeDefaults = () => ({
  [HUDDLE_NARRATIVE_FIELDS.HIGHLIGHT]: '',
  [HUDDLE_NARRATIVE_FIELDS.RISK]: '',
  [HUDDLE_NARRATIVE_FIELDS.SUPPORT]: '',
});

const DAY_LABEL_DEFAULT = {
  ngoaiTru: 'Thời gian từ 0h00 - 23h59',
  nhapVien: 'Thời gian từ 7h00 - 07h00',
  hoatDong: 'Thời gian từ 7h00 - 07h00',
  benhNoiTru: 'Thời gian từ 7h00 - 07h00',
};

const pad2 = (value) => String(value).padStart(2, '0');

export const toDateKey = (date = new Date()) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

export const formatDateKeyToVn = (dateKey = '') => {
  const [year, month, day] = String(dateKey).split('-');
  if (!year || !month || !day) return '';
  return `${day}/${month}/${year}`;
};

const toDateObject = (date = new Date()) => {
  const parsed = new Date(date);
  parsed.setHours(0, 0, 0, 0);
  return parsed;
};

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const trimText = (value) => String(value ?? '').trim();

const createEmptyBoard = () => ({
  ngoaiTru: {
    total: 0,
    phongKham: 0,
    ivf: 0,
    capCuu: 0,
    timeLabel: DAY_LABEL_DEFAULT.ngoaiTru,
  },
  nhapVien: {
    total: 0,
    san: 0,
    phu: 0,
    nhi: 0,
    daKhoa: 0,
    timeLabel: DAY_LABEL_DEFAULT.nhapVien,
  },
  hoatDong: {
    sanhMo: 0,
    sanhThuong: 0,
    phauThuat: 0,
    thuThuat: 0,
    timeLabel: DAY_LABEL_DEFAULT.hoatDong,
  },
  noiSoiTieuHoa: {
    total: 0,
  },
  benhNoiTru: {
    total: 0,
    ntSanPhu: 0,
    sanBe: 0,
    nhi: 0,
    daKhoa: 0,
    ccSan: 0,
    phongSanh: 0,
    cmhs: 0,
    ccDaKhoa: 0,
    timeLabel: DAY_LABEL_DEFAULT.benhNoiTru,
  },
});

const emptyStore = () => ({ byDate: {} });

const sanitizeSummaryItems = (items = []) => {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => ({
      label: trimText(item?.label),
      value: item?.value ?? '',
      tone: trimText(item?.tone),
    }))
    .filter((item) => item.label && String(item.value).trim() !== '');
};

export const createSummaryItems = (items = []) => sanitizeSummaryItems(items);

export const createNotes = (notes = []) => {
  if (!Array.isArray(notes)) return [];
  return notes.map((item) => trimText(item)).filter(Boolean);
};

export const createHuddleNarrativeNotes = (values = {}, labels = {}) => createNotes([
  values?.[HUDDLE_NARRATIVE_FIELDS.HIGHLIGHT]
    ? `${labels.highlight || 'Nội dung nổi bật Huddle'}: ${values[HUDDLE_NARRATIVE_FIELDS.HIGHLIGHT]}`
    : '',
  values?.[HUDDLE_NARRATIVE_FIELDS.RISK]
    ? `${labels.risk || 'Rủi ro / tồn đọng cần theo dõi'}: ${values[HUDDLE_NARRATIVE_FIELDS.RISK]}`
    : '',
  values?.[HUDDLE_NARRATIVE_FIELDS.SUPPORT]
    ? `${labels.support || 'Đề xuất / hỗ trợ cần điều phối'}: ${values[HUDDLE_NARRATIVE_FIELDS.SUPPORT]}`
    : '',
]);

const mergeBoard = (currentBoard = createEmptyBoard(), incomingBoard = {}) => {
  const base = createEmptyBoard();
  const nextBoard = { ...base, ...currentBoard };

  Object.keys(base).forEach((sectionKey) => {
    nextBoard[sectionKey] = {
      ...base[sectionKey],
      ...(currentBoard?.[sectionKey] || {}),
    };

    if (incomingBoard?.[sectionKey]) {
      Object.entries(incomingBoard[sectionKey]).forEach(([fieldKey, value]) => {
        if (fieldKey === 'timeLabel') {
          nextBoard[sectionKey][fieldKey] = trimText(value) || base[sectionKey].timeLabel;
          return;
        }
        nextBoard[sectionKey][fieldKey] = toNumber(value);
      });
    }
  });

  return nextBoard;
};

const aggregateBoards = (boards = [], rangeLabel = '') => {
  const aggregated = createEmptyBoard();

  boards.forEach((board) => {
    Object.entries(aggregated).forEach(([sectionKey, sectionValue]) => {
      Object.keys(sectionValue).forEach((fieldKey) => {
        if (fieldKey === 'timeLabel') return;
        aggregated[sectionKey][fieldKey] += toNumber(board?.[sectionKey]?.[fieldKey]);
      });
      aggregated[sectionKey].timeLabel = rangeLabel || aggregated[sectionKey].timeLabel;
    });
  });

  return aggregated;
};

const enumerateDateKeys = (fromDate, toDate) => {
  const start = toDateObject(fromDate);
  const end = toDateObject(toDate);
  const dates = [];
  const cursor = new Date(start);

  while (cursor <= end) {
    dates.push(toDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  return dates;
};

const sanitizeStore = (raw) => {
  if (!raw || typeof raw !== 'object' || !raw.byDate || typeof raw.byDate !== 'object') {
    return emptyStore();
  }

  const nextStore = emptyStore();
  Object.entries(raw.byDate).forEach(([dateKey, bucket]) => {
    nextStore.byDate[dateKey] = {
      board: mergeBoard(createEmptyBoard(), bucket?.board || {}),
      reports: typeof bucket?.reports === 'object' && bucket?.reports ? bucket.reports : {},
    };
  });

  return nextStore;
};

export const readHuddleStore = async () => {
  const raw = await Promise.resolve(layDuLieu(STORAGE_KEY, emptyStore()));
  return sanitizeStore(raw);
};

const saveHuddleStore = async (store) => {
  await Promise.resolve(luuDuLieu(STORAGE_KEY, store));
};

export const saveHuddleSubmissionForDate = async ({
  date = new Date(),
  departmentId,
  departmentName,
  pillarKey,
  title,
  summaryItems = [],
  notes = [],
  boardData = null,
  sourcePayload = null,
  reportedAt = new Date().toISOString(),
}) => {
  if (!departmentId || !departmentName || !pillarKey) {
    throw new Error('Thiếu departmentId, departmentName hoặc pillarKey để lưu Huddle.');
  }

  const store = await readHuddleStore();
  const dateKey = toDateKey(date);
  const currentBucket = store.byDate?.[dateKey] || { board: createEmptyBoard(), reports: {} };

  const report = {
    departmentId,
    departmentName,
    pillarKey,
    title: trimText(title) || departmentName,
    summaryItems: sanitizeSummaryItems(summaryItems),
    notes: createNotes(notes),
    reportedAt,
    updatedAt: new Date().toISOString(),
    sourcePayload,
  };

  const updatedStore = {
    ...store,
    byDate: {
      ...store.byDate,
      [dateKey]: {
        board: mergeBoard(currentBucket.board, boardData || {}),
        reports: {
          ...(currentBucket.reports || {}),
          [departmentId]: report,
        },
      },
    },
  };

  await saveHuddleStore(updatedStore);
  return updatedStore.byDate[dateKey];
};

export const getHuddleSnapshotForDate = async (date = new Date()) => {
  const store = await readHuddleStore();
  const dateKey = toDateKey(date);
  const bucket = store.byDate?.[dateKey] || { board: createEmptyBoard(), reports: {} };
  const reports = Object.values(bucket.reports || {}).sort((a, b) => {
    const left = trimText(a.departmentName).toLowerCase();
    const right = trimText(b.departmentName).toLowerCase();
    return left.localeCompare(right, 'vi');
  });

  return {
    dateKey,
    dateLabel: formatDateKeyToVn(dateKey),
    dateRangeLabel: formatDateKeyToVn(dateKey),
    board: mergeBoard(createEmptyBoard(), bucket.board),
    reports,
    totalSubmissions: reports.length,
    reportsByPillar: HUDDLE_PILLARS.map((pillar) => ({
      ...pillar,
      reports: reports.filter((report) => report.pillarKey === pillar.key),
    })),
  };
};

export const getHuddleSnapshotForRange = async (fromDate = new Date(), toDate = new Date()) => {
  const store = await readHuddleStore();
  const start = toDateObject(fromDate);
  const end = toDateObject(toDate);
  const [safeFrom, safeTo] = start <= end ? [start, end] : [end, start];
  const dateKeys = enumerateDateKeys(safeFrom, safeTo);
  const rangeLabel = `${formatDateKeyToVn(toDateKey(safeFrom))} - ${formatDateKeyToVn(toDateKey(safeTo))}`;

  const boards = [];
  const allReports = [];

  dateKeys.forEach((dateKey) => {
    const bucket = store.byDate?.[dateKey];
    if (!bucket) return;

    boards.push(mergeBoard(createEmptyBoard(), bucket.board));
    Object.values(bucket.reports || {}).forEach((report) => {
      allReports.push({
        ...report,
        reportDateKey: dateKey,
        reportDateLabel: formatDateKeyToVn(dateKey),
      });
    });
  });

  const latestByDepartment = new Map();
  allReports.forEach((report) => {
    const current = latestByDepartment.get(report.departmentId);
    if (!current) {
      latestByDepartment.set(report.departmentId, { ...report, submissionCount: 1 });
      return;
    }

    const currentTime = new Date(current.updatedAt || current.reportedAt || 0).getTime();
    const reportTime = new Date(report.updatedAt || report.reportedAt || 0).getTime();
    if (reportTime >= currentTime) {
      latestByDepartment.set(report.departmentId, {
        ...report,
        submissionCount: (current.submissionCount || 1) + 1,
      });
      return;
    }

    latestByDepartment.set(report.departmentId, {
      ...current,
      submissionCount: (current.submissionCount || 1) + 1,
    });
  });

  const reports = [...latestByDepartment.values()].sort((left, right) => {
    const leftName = trimText(left.departmentName).toLowerCase();
    const rightName = trimText(right.departmentName).toLowerCase();
    return leftName.localeCompare(rightName, 'vi');
  });

  return {
    dateKey: `${toDateKey(safeFrom)}__${toDateKey(safeTo)}`,
    dateLabel: rangeLabel,
    dateRangeLabel: rangeLabel,
    fromDateKey: toDateKey(safeFrom),
    toDateKey: toDateKey(safeTo),
    board: aggregateBoards(boards, `Tổng hợp từ ${rangeLabel}`),
    reports,
    totalSubmissions: allReports.length,
    reportsByPillar: HUDDLE_PILLARS.map((pillar) => ({
      ...pillar,
      reports: reports.filter((report) => report.pillarKey === pillar.key),
    })),
  };
};

export const buildMetricValue = (value) => toNumber(value).toLocaleString('vi-VN');
