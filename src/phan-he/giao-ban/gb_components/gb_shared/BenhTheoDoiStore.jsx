import { layDuLieu, luuDuLieu } from './TienIchLuuTru.jsx';

const STORAGE_KEY = 'GB_BENH_THEO_DOI_HISTORY_V2';
const MAX_HISTORY_ITEMS = 600;

const pad2 = (value) => String(value).padStart(2, '0');

const toDateKey = (date = new Date()) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

const normalizeText = (value) => String(value ?? '').trim();

const normalizeArray = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeText(item)).filter(Boolean);
  }
  const text = normalizeText(value);
  return text ? [text] : [];
};

const normalizeSbar = (sbar = {}) => ({
  s: normalizeText(sbar.s || sbar.S || sbar.S_TinhHuong),
  b: normalizeText(sbar.b || sbar.B || sbar.B_NenTang),
  a: normalizeText(sbar.a || sbar.A || sbar.A_DanhGia),
  r: normalizeText(sbar.r || sbar.R || sbar.R_DeXuat),
});

const normalizeName = (value) => normalizeText(value).toLowerCase();

const buildFingerprint = ({ sourceId, benhNhan, chanDoan, khoa, dateKey }) => {
  const pieces = [sourceId, dateKey, normalizeName(benhNhan), normalizeName(chanDoan), normalizeName(khoa)];
  return pieces.join('|');
};

const emptyHistory = () => [];

export const readBenhTheoDoiHistory = async () => {
  const raw = await Promise.resolve(layDuLieu(STORAGE_KEY, emptyHistory()));
  return Array.isArray(raw) ? raw : emptyHistory();
};

const saveBenhTheoDoiHistory = async (items) => {
  await Promise.resolve(luuDuLieu(STORAGE_KEY, items));
};

export const recordBenhTheoDoiSnapshot = async ({
  sourceId,
  sourceLabel,
  cases = [],
  snapshotAt = new Date().toISOString(),
}) => {
  if (!sourceId || !sourceLabel || !Array.isArray(cases) || cases.length === 0) {
    return [];
  }

  const dateKey = toDateKey(snapshotAt);
  const normalizedEntries = cases
    .map((item, index) => {
      const benhNhan = normalizeText(item?.benhNhan || item?.hoTen || item?.tenBenhNhan);
      if (!benhNhan) return null;

      const chanDoan = normalizeText(item?.chanDoan);
      const khoa = normalizeText(item?.khoa || item?.sourceKhoa || sourceLabel);
      const coCanhBao = normalizeArray(item?.coCanhBao || item?.flags || item?.canhBao);
      const sbar = normalizeSbar(item?.sbar || item);

      return {
        id: `${sourceId}_${dateKey}_${index}_${benhNhan}`,
        fingerprint: buildFingerprint({ sourceId, benhNhan, chanDoan, khoa, dateKey }),
        sourceId,
        sourceLabel,
        snapshotAt,
        dateKey,
        benhNhan,
        khoa,
        chanDoan,
        coCanhBao,
        sbar,
        dienTienMoiNhat: normalizeText(item?.dienTienMoiNhat || item?.dienTien),
        chiDaoBGD: normalizeText(item?.chiDaoBGD || item?.chiDao),
        status: normalizeText(item?.status || 'DANG_THEO_DOI'),
      };
    })
    .filter(Boolean);

  if (normalizedEntries.length === 0) {
    return [];
  }

  const history = await readBenhTheoDoiHistory();
  const nextMap = new Map(history.map((item) => [item.fingerprint, item]));
  normalizedEntries.forEach((entry) => {
    nextMap.set(entry.fingerprint, entry);
  });

  const nextHistory = [...nextMap.values()]
    .sort((left, right) => new Date(right.snapshotAt).getTime() - new Date(left.snapshotAt).getTime())
    .slice(0, MAX_HISTORY_ITEMS);

  await saveBenhTheoDoiHistory(nextHistory);
  return normalizedEntries;
};

export const archiveBenhTheoDoiCase = async (item, metadata = {}) => {
  return recordBenhTheoDoiSnapshot({
    sourceId: metadata.sourceId || 'BENH_THEO_DOI_TAB',
    sourceLabel: metadata.sourceLabel || 'Tab bệnh theo dõi',
    snapshotAt: metadata.snapshotAt || new Date().toISOString(),
    cases: [
      {
        ...item,
        benhNhan: item?.benhNhan,
        chanDoan: item?.chanDoan,
        khoa: item?.khoa,
        coCanhBao: item?.coDo ? [...normalizeArray(item?.coCanhBao), 'Chỉ đạo khẩn'] : normalizeArray(item?.coCanhBao),
        sbar: item?.sbar,
        dienTienMoiNhat: item?.dienTienMoiNhat,
        chiDaoBGD: item?.chiDaoBGD,
        status: metadata.status || 'DA_HA_BANG',
      },
    ],
  });
};
