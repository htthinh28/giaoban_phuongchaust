import { Platform } from 'react-native';
import { FONT_CHU } from '../../cau-hinh/hang-so-he-thong';

export const COLORS = {
  primary: '#d63384',
  primaryLight: '#fce7f3',
  primaryDark: '#9d174d',
  surface: 'rgba(255, 255, 255, 0.95)',
  surfaceSoft: 'rgba(255, 255, 255, 0.72)',
  border: 'rgba(214, 51, 132, 0.14)',
  text: '#1f2937',
  textMuted: '#6b7280',
  success: '#15803d',
  warning: '#b45309',
  danger: '#b91c1c',
  info: '#1d4ed8',
  appBg: '#fce7f3',
  glassLine: 'rgba(255, 255, 255, 0.65)',
};

/**
 * Dùng thống nhất FONT_CHU (System / stack web) — Montserrat/Nunito không được embed
 * nên trình duyệt hay bị lệch dấu tiếng Việt hoặc độ đậm nhân tạo.
 */
export const TITLE_FONT = FONT_CHU.chinh;
export const BODY_FONT = FONT_CHU.chinh;
export const MONO_FONT =
  Platform.OS === 'web'
    ? 'ui-monospace, SFMono-Regular, "Cascadia Code", Consolas, Menlo, Monaco, monospace'
    : 'Courier';

export const WORKSPACES = [
  { id: 'TIEP_NHAN', short: 'B1', title: 'Sàng lọc & Đánh giá Điều dưỡng', icon: '\uD83E\uDE7A', range: 'I, III-V', subtitle: 'Phần hệ 1 - Nutritional Screening & Assessment. Điều dưỡng tiếp nhận, đo sinh hiệu, cân đo, đánh giá đau, té ngã, tự tử và sàng lọc dinh dưỡng.' },
  { id: 'CHAN_DOAN', short: 'B2', title: '\u0043\u0068\u1ea9\u006e\u0020\u0111\u006f\u00e1\u006e\u0020\u0074\u0068\u0065\u006f\u0020\u0049\u0043\u0044\u0031\u0030\u0020\u2192\u0020\u0054\u1ea3\u0069\u0020\u0042\u0069\u1ec3\u0075\u0020\u006d\u1eabu\u0020\u006b\u0068\u00e1\u006d\u0020\u0063\u0068\u0075\u0079\u00ea\u006e\u0020\u0062\u0069\u1ec7\u0074', icon: '\uD83E\uDE7A', range: 'II, VI, XI, XVI', subtitle: '\u0042\u00e1\u0063\u0020\u0073\u0129\u0020\u006e\u0068\u1ead\u0070\u0020\u006d\u00e3\u0020\u0049\u0043\u0044\u002d\u0031\u0030\u0020\u0111\u1ec3\u0020\u0068\u1ec7\u0020\u0074\u0068\u1ed1\u006e\u0067\u0020\u00e1\u006e\u0068\u0020\u0078\u1ea1\u0020\u0073\u0061\u006e\u0067\u0020\u004c\u0069\u0073\u0074\u0020\u006d\u1eabu\u002c\u0020\u006d\u1edf\u0020\u0062\u0069\u1ec3\u0075\u0020\u006d\u1eabu\u0020\u006b\u0068\u00e1\u006d\u0020\u0063\u0068\u0075\u0079\u00ea\u006e\u0020\u0062\u0069\u1ec7\u0074\u0020\u0076\u00e0\u0020\u0053\u0074\u0069\u0063\u006b\u0020\u0042\u006f\u0078\u0020\u0111\u1ec3\u0020\u0062\u00e1\u0063\u0020\u0073\u0129\u0020\u0063\u0068\u1ec9\u0020\u0063\u1ea7\u006e\u0020\u0074\u0069\u0063\u006b\u0020\u0074\u0068\u0065\u006f\u0020\u006d\u1ed1\u0063\u0020\u006c\u00e2\u006d\u0020\u0073\u00e0\u006e\u0067\u0020\u0076\u00e0\u0020\u0061\u006e\u0020\u0074\u006f\u00e0\u006e\u002e' },
  { id: 'CHI_DINH', short: 'B3', title: '\u0043\u0068\u1ec9\u0020\u0111\u1ecb\u006e\u0068\u0020\u0043\u1ead\u006e\u0020\u006c\u00e2\u006d\u0020\u0073\u00e0\u006e\u0067\u0020\u0026\u0020\u0044\u1ecb\u0063\u0068\u0020\u0076\u1ee5\u0020\u2192\u0020\u0054\u01b0\u01a1\u006e\u0067\u0020\u0074\u00e1\u0063\u0020\u0063\u0068\u0075\u0079\u00ea\u006e\u0020\u0073\u00e2\u0075', icon: '\uD83E\uDDE0', range: 'VII-X', subtitle: '\u0048\u1ec7\u0020\u0074\u0068\u1ed1\u006e\u0067\u0020\u0068\u0069\u1ec3\u006e\u0020\u0074\u0068\u1ecb\u0020\u0046\u006c\u006f\u0077\u0063\u0068\u0061\u0072\u0074\u0020\u006b\u0068\u0075\u0079\u1ebf\u006e\u0020\u0063\u00e1\u006f\u002c\u0020\u004f\u0072\u0064\u0065\u0072\u0020\u0053\u0065\u0074\u002c\u0020\u0064\u1ecb\u0063\u0068\u0020\u0076\u1ee5\u0020\u0076\u00e0\u0020\u0070\u006f\u0070\u0075\u0070\u0020\u0068\u01b0\u1edb\u006e\u0067\u0020\u0064\u1eab\u006e\u0020\u002f\u0020\u0045\u0042\u004d\u0020\u006d\u00e0\u0020\u006b\u0068\u00f4\u006e\u0067\u0020\u006c\u00e0\u006d\u0020\u0067\u0069\u00e1\u006e\u0020\u0111\u006f\u1ea1\u006e\u0020\u006c\u0075\u1ed3\u006e\u0067\u0020\u006c\u00e0\u006d\u0020\u0076\u0069\u1ec7\u0063\u002e' },
  { id: 'PDF', short: 'B4', title: '\u0054\u1ed5\u006e\u0067\u0020\u0068\u1ee3\u0070\u0020\u0068\u1ed3\u0020\u0073\u01a1\u0020\u0050\u0044\u0046\u0020\u2192\u0020\u0042\u00e0\u006e\u0020\u0067\u0069\u0061\u006f\u0020\u0026\u0020\u0049\u006e\u0020\u1ea5\u006e', icon: '\uD83D\uDCC4', range: 'XII-XIV', subtitle: '\u004b\u0068\u0069\u0020\u0062\u00e1\u0063\u0020\u0073\u0129\u0020\u0068\u006f\u00e0\u006e\u0020\u0074\u1ea5\u0074\u0020\u0050\u0061\u0074\u0068\u0077\u0061\u0079\u002c\u0020\u0068\u1ec7\u0020\u0074\u0068\u1ed1\u006e\u0067\u0020\u0074\u1ef1\u0020\u0111\u1ed9\u006e\u0067\u0020\u0062\u0069\u00ea\u006e\u0020\u0064\u1ecb\u0063\u0068\u0020\u0053\u0074\u0069\u0063\u006b\u0020\u0042\u006f\u0078\u002c\u0020\u0063\u00e1\u0063\u0020\u0064\u1ecb\u0063\u0068\u0020\u0076\u1ee5\u0020\u0111\u00e3\u0020\u0063\u0068\u1ec9\u0020\u0111\u1ecb\u006e\u0068\u0020\u0076\u00e0\u0020\u0050\u0061\u0074\u0069\u0065\u006e\u0074\u0020\u004f\u0075\u0074\u0070\u0075\u0074\u0020\u0074\u0068\u00e0\u006e\u0068\u0020\u0068\u1ed3\u0020\u0073\u01a1\u0020\u0050\u0044\u0046\u0020\u006e\u0067\u0075\u0079\u00ea\u006e\u0020\u0076\u1eb9\u006e\u002c\u0020\u0070\u0068\u1ee5\u0063\u0020\u0076\u1ee5\u0020\u0062\u00e0\u006e\u0020\u0067\u0069\u0061\u006f\u0020\u0076\u00e0\u0020\u0069\u006e\u0020\u1ea5\u006e\u002e' },
  { id: 'QLCL', short: 'B5', title: '\u0051\u0075\u1ea3\u006e\u0020\u006c\u00fd\u0020\u0063\u0068\u1ea5\u0074\u0020\u006c\u01b0\u1ee3\u006e\u0067\u0020\u2192\u0020\u0054\u0068\u0065\u006f\u0020\u0064\u00f5\u0069\u0020\u004b\u0050\u0049', icon: '\uD83D\uDCCA', range: 'XV, XVII-XX', subtitle: '\u0044\u1eef\u0020\u006c\u0069\u1ec7\u0075\u0020\u0074\u1eeb\u0020\u0063\u00e1\u0063\u0020\u0063\u0061\u0020\u0073\u1eed\u0020\u0064\u1ee5\u006e\u0067\u0020\u0043\u0050\u0057\u0020\u0111\u01b0\u1ee3\u0063\u0020\u0111\u1ea9\u0079\u0020\u0076\u1ec1\u0020\u006c\u1edb\u0070\u0020\u0071\u0075\u1ea3\u006e\u0020\u0074\u0072\u1ecb\u0020\u0063\u0068\u1ea5\u0074\u0020\u006c\u01b0\u1ee3\u006e\u0067\u0020\u0111\u1ec3\u0020\u0074\u0068\u0065\u006f\u0020\u0064\u00f5\u0069\u0020\u004b\u0050\u0049\u002c\u0020\u0056\u0061\u0072\u0069\u0061\u006e\u0063\u0065\u002c\u0020\u0045\u0042\u004d\u0020\u0076\u00e0\u0020\u0061\u0075\u0064\u0069\u0074\u002e' },
];

export const TEMPLATE_20_MUC = [
  { id: 'I', name: '\u0054\u0068\u00f4\u006e\u0067\u0020\u0074\u0069\u006e\u0020\u0063\u0068\u0075\u006e\u0067', workspace: 'TIEP_NHAN' },
  { id: 'II', name: '\u004d\u1ee5\u0063\u0020\u0074\u0069\u00ea\u0075\u0020\u0111\u0069\u1ec1\u0075\u0020\u0074\u0072\u1ecb', workspace: 'CHAN_DOAN' },
  { id: 'III', name: '\u0054\u0069\u00ea\u0075\u0020\u0063\u0068\u0075\u1ea9\u006e\u0020\u0111\u01b0\u0061\u0020\u0076\u00e0\u006f\u0020\u002f\u0020\u004c\u006f\u1ea1\u0069\u0020\u0074\u0072\u1eeb', workspace: 'TIEP_NHAN' },
  { id: 'IV', name: '\u0054\u0069\u00ea\u0075\u0020\u0063\u0068\u0075\u1ea9\u006e\u0020\u006e\u0068\u1ead\u0070\u0020\u0076\u0069\u1ec7\u006e', workspace: 'TIEP_NHAN' },
  { id: 'V', name: '\u0110\u00e1\u006e\u0068\u0020\u0067\u0069\u00e1\u0020\u0062\u0061\u006e\u0020\u0111\u1ea7\u0075\u0020\u002d\u0020\u0053\u0069\u006e\u0068\u0020\u0068\u0069\u1ec7\u0075\u0020\u0074\u1ef1\u0020\u0111\u1ed9\u006e\u0067', workspace: 'TIEP_NHAN' },
  { id: 'VI', name: '\u0050\u0068\u00e2\u006e\u0020\u0074\u1ea7\u006e\u0067\u0020\u006d\u1ee9\u0063\u0020\u0111\u1ed9\u0020\u0062\u1ec7\u006e\u0068\u0020\u0074\u0068\u0065\u006f\u0020\u0049\u0043\u0044\u0031\u0030', workspace: 'CHAN_DOAN' },
  { id: 'VII', name: '\u004c\u01b0\u0075\u0020\u0111\u1ed3\u0020\u0074\u1ed5\u006e\u0067\u0020\u0074\u0068\u1ec3', workspace: 'CHI_DINH' },
  { id: 'VIII', name: '\u0051\u0075\u0079\u0020\u0074\u0072\u00ec\u006e\u0068\u0020\u0111\u0069\u1ec1\u0075\u0020\u0074\u0072\u1ecb\u0020\u0074\u0068\u0065\u006f\u0020\u0067\u0069\u0061\u0069\u0020\u0111\u006f\u1ea1\u006e', workspace: 'CHI_DINH' },
  { id: 'IX', name: '\u0043\u1ead\u006e\u0020\u006c\u00e2\u006d\u0020\u0073\u00e0\u006e\u0067\u0020\u0026\u0020\u0043\u0068\u1ec9\u0020\u0111\u1ecb\u006e\u0068\u0020\u0074\u0068\u0065\u006f\u0020\u0064\u0069\u1ec5\u006e\u0020\u0074\u0069\u1ebf\u006e', workspace: 'CHI_DINH' },
  { id: 'X', name: '\u0110\u0069\u1ec1\u0075\u0020\u0074\u0072\u1ecb\u0020\u006e\u1ed9\u0069\u0020\u006b\u0068\u006f\u0061\u002c\u0020\u0043\u0061\u006e\u0020\u0074\u0068\u0069\u1ec7\u0070\u002c\u0020\u0043\u0068\u0103\u006d\u0020\u0073\u00f3\u0063\u0020\u0111\u0069\u1ec1\u0075\u0020\u0064\u01b0\u1ee1\u006e\u0067', workspace: 'CHI_DINH' },
  { id: 'XI', name: '\u0110\u0069\u1ec3\u006d\u0020\u006b\u0069\u1ec3\u006d\u0020\u0073\u006f\u00e1\u0074\u0020\u0061\u006e\u0020\u0074\u006f\u00e0\u006e\u0020\u004a\u0043\u0049', workspace: 'CHAN_DOAN' },
  { id: 'XII', name: '\u0042\u0069\u1ebf\u006e\u0020\u0063\u0068\u1ee9\u006e\u0067\u0020\u0026\u0020\u0058\u1eed\u0020\u0074\u0072\u00ed', workspace: 'PDF' },
  { id: 'XIII', name: '\u0054\u0069\u00ea\u0075\u0020\u0063\u0068\u0075\u1ea9\u006e\u0020\u0078\u0075\u1ea5\u0074\u0020\u0076\u0069\u1ec7\u006e\u0020\u0026\u0020\u0048\u01b0\u1edb\u006e\u0067\u0020\u0064\u1eab\u006e\u0020\u0073\u0061\u0075\u0020\u0078\u0075\u1ea5\u0074\u0020\u0076\u0069\u1ec7\u006e', workspace: 'PDF' },
  { id: 'XIV', name: '\u0047\u0069\u00e1\u006f\u0020\u0064\u1ee5\u0063\u0020\u0073\u1ee9\u0063\u0020\u006b\u0068\u1ecf\u0065\u0020\u0026\u0020\u0054\u0068\u0065\u006f\u0020\u0064\u00f5\u0069', workspace: 'PDF' },
  { id: 'XV', name: '\u004b\u0050\u0049\u0020\u0074\u0068\u0065\u006f\u0020\u0064\u00f5\u0069\u0020\u0043\u006c\u0069\u006e\u0069\u0063\u0061\u006c\u0020\u0050\u0061\u0074\u0068\u0077\u0061\u0079', workspace: 'QLCL' },
  { id: 'XVI', name: '\u0043\u0068\u0065\u0063\u006b\u006c\u0069\u0073\u0074\u0020\u0074\u0068\u1ef1\u0063\u0020\u0074\u0068\u0069\u0020\u0064\u00e0\u006e\u0068\u0020\u0063\u0068\u006f\u0020\u0042\u0053\u002f\u0110\u0044', workspace: 'CHAN_DOAN' },
  { id: 'XVII', name: 'Variance Management', workspace: 'QLCL' },
  { id: 'XVIII', name: '\u0050\u0068\u1ee5\u0020\u006c\u1ee5\u0063\u0020\u0064\u1eef\u0020\u006c\u0069\u1ec7\u0075\u0020\u0063\u0061\u0020\u0062\u1ec7\u006e\u0068', workspace: 'QLCL' },
  { id: 'XIX', name: '\u0054\u00e0\u0069\u0020\u006c\u0069\u1ec7\u0075\u0020\u0074\u0068\u0061\u006d\u0020\u006b\u0068\u1ea3\u006f\u0020\u0045\u0042\u004d', workspace: 'QLCL' },
  { id: 'XX', name: '\u0048\u01b0\u1edb\u006e\u0067\u0020\u0064\u1eab\u006e\u0020\u0074\u0072\u0069\u1ec3\u006e\u0020\u006b\u0068\u0061\u0069\u0020\u0026\u0020\u0041\u0075\u0064\u0069\u0074', workspace: 'QLCL' },
];

const BASE_CARE_CONTINUUM = [
  { id: 'NGOAI_TRU_TIEP_NHAN', label: 'Ngoại trú - tiếp nhận', hint: 'Mở hồ sơ HIS, xác minh BHYT, định danh và lý do đến khám.' },
  { id: 'NGOAI_TRU_DANH_GIA', label: 'Ngoại trú - đánh giá', hint: 'Khám ban đầu, chỉ định cận lâm sàng, phân luồng chuyên khoa.' },
  { id: 'QUYET_DINH_NHAP_VIEN', label: 'Quyết định nhập viện / thủ thuật', hint: 'Xác nhận điều kiện để chuyển sang điều trị nội trú hoặc can thiệp.' },
  { id: 'NOI_TRU_DIEU_TRI', label: 'Nội trú - điều trị', hint: 'Thực hiện y lệnh, checklist an toàn và theo dõi theo ca.' },
  { id: 'RA_VIEN_TAI_KHAM', label: 'Ra viện / tái khám', hint: 'Bàn giao, in đầu ra, hẹn tái khám và chăm sóc sau ra viện.' },
];

const BASE_HARD_STOPS = [
  { id: 'PATIENT_ID', label: 'Định danh đúng người bệnh trước mọi can thiệp', critical: true },
  { id: 'ELIGIBILITY_CONFIRMED', label: 'Đã xác nhận điều kiện kích hoạt quy trình từ HIS', critical: true },
  { id: 'ORDER_RECON', label: 'Order set liên quan đã được đối chiếu giữa các khoa/phòng', critical: true },
  { id: 'EDU_DONE', label: 'Người bệnh / thân nhân đã được giải thích luồng xử trí tiếp theo', critical: true },
  { id: 'HANDOVER_READY', label: 'Bàn giao ca trực, ra viện hoặc chuyển tuyến đã sẵn sàng', critical: true },
];

const BASE_OUTPUT_CHANNELS = ['HTML', 'PDF', 'Zalo', 'App người bệnh'];

const BASE_PATIENT_OUTPUT_TEMPLATE = {
  mucTieu: [
    'Đi đúng workflow 20 bước theo phiên bản quy trình đang được HIS kích hoạt.',
    'Đảm bảo điểm chạm ngoại trú, nội trú và ra viện được bàn giao đầy đủ.',
    'Giảm sai lệch giữa chỉ định lâm sàng, vận hành và chăm sóc sau điều trị.',
  ],
  defaultOrders: ['Đồng bộ order set theo workflow', 'Kích hoạt checklist điều phối theo ca'],
  carePlanByEncounter: {
    NGOAI_TRU: 'Hoàn tất chỉ định ngoại trú, theo dõi đủ kết quả và quay lại quầy điều phối đúng lịch.',
    NOI_TRU: 'Bám sát y lệnh nội trú, bàn giao đủ giữa các ca và chuẩn bị ra viện an toàn.',
  },
  loiKhuyen: 'Mang theo giấy tờ HIS, toa thuốc và các kết quả mới nhất ở mọi điểm chuyển tuyến trong quy trình.',
  taiKham: 'Tái khám hoặc tái lượng giá theo lịch hẹn được sinh tự động từ workflow hiện hành.',
  emergencyBox: 'Quay lại bệnh viện ngay nếu xuất hiện dấu hiệu nặng, diễn tiến bất thường hoặc được HIS/điều dưỡng liên hệ tái nhập viện.',
};

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

const CP1252_CHAR_TO_BYTE = {
  '\u20AC': 0x80,
  '\u201A': 0x82,
  '\u0192': 0x83,
  '\u201E': 0x84,
  '\u2026': 0x85,
  '\u2020': 0x86,
  '\u2021': 0x87,
  '\u02C6': 0x88,
  '\u2030': 0x89,
  '\u0160': 0x8A,
  '\u2039': 0x8B,
  '\u0152': 0x8C,
  '\u017D': 0x8E,
  '\u2018': 0x91,
  '\u2019': 0x92,
  '\u201C': 0x93,
  '\u201D': 0x94,
  '\u2022': 0x95,
  '\u2013': 0x96,
  '\u2014': 0x97,
  '\u02DC': 0x98,
  '\u2122': 0x99,
  '\u0161': 0x9A,
  '\u203A': 0x9B,
  '\u0153': 0x9C,
  '\u017E': 0x9E,
  '\u0178': 0x9F,
};

let boGiaiMaUtf8Strict = null;
try {
  if (typeof TextDecoder !== 'undefined') {
    boGiaiMaUtf8Strict = new TextDecoder('utf-8', { fatal: true });
  }
} catch (_error) {
  boGiaiMaUtf8Strict = null;
}

function thuMaHoaCp1252(value = '') {
  const bytes = [];

  for (const kyTu of String(value)) {
    const maKyTu = kyTu.codePointAt(0);
    if (maKyTu <= 0xFF) {
      bytes.push(maKyTu);
      continue;
    }

    const byteMoRong = CP1252_CHAR_TO_BYTE[kyTu];
    if (byteMoRong !== undefined) {
      bytes.push(byteMoRong);
      continue;
    }

    return null;
  }

  return new Uint8Array(bytes);
}

export function chuanHoaDuLieuTextUnicodeRuntime(value) {
  if (typeof value === 'string') {
    if (!boGiaiMaUtf8Strict) {
      return value;
    }

    let hienTai = value;
    for (let index = 0; index < 4; index += 1) {
      const bytes = thuMaHoaCp1252(hienTai);
      if (!bytes) {
        break;
      }

      let daGiaiMa = '';
      try {
        daGiaiMa = boGiaiMaUtf8Strict.decode(bytes);
      } catch (_error) {
        break;
      }

      if (daGiaiMa === hienTai) {
        break;
      }

      hienTai = daGiaiMa;
    }

    return hienTai;
  }

  if (Array.isArray(value)) {
    return value.map((item) => chuanHoaDuLieuTextUnicodeRuntime(item));
  }

  if (value && typeof value === 'object') {
    return Object.keys(value).reduce((ketQua, key) => {
      ketQua[key] = chuanHoaDuLieuTextUnicodeRuntime(value[key]);
      return ketQua;
    }, {});
  }

  return value;
}

function chuanHoaText(value = '') {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function mergePatientOutputTemplate(base = {}, override = {}) {
  return {
    ...base,
    ...override,
    carePlanByEncounter: {
      ...(base.carePlanByEncounter || {}),
      ...(override.carePlanByEncounter || {}),
    },
  };
}

function normalizeSpecialtiesMap(rawSpecialties = {}, fallbackSpecialties = {}) {
  if (rawSpecialties && !Array.isArray(rawSpecialties) && typeof rawSpecialties === 'object') {
    return { ...fallbackSpecialties, ...rawSpecialties };
  }

  if (Array.isArray(rawSpecialties)) {
    return rawSpecialties.reduce((acc, item, index) => {
      const specialtyKey = item?.id || item?.key || item?.code || `BRANCH_${index + 1}`;
      acc[specialtyKey] = {
        label: item?.label || item?.name || specialtyKey,
        summary: item?.summary || item?.description || '',
        nodes: Array.isArray(item?.nodes) ? item.nodes : [],
      };
      return acc;
    }, { ...fallbackSpecialties });
  }

  return { ...fallbackSpecialties };
}

function mergeClinicalForm(baseForm = {}, overrideForm = {}) {
  if (!overrideForm || typeof overrideForm !== 'object' || Array.isArray(overrideForm)) {
    return baseForm || null;
  }

  return {
    ...(baseForm || {}),
    ...overrideForm,
    sections: Array.isArray(overrideForm.sections) && overrideForm.sections.length > 0
      ? overrideForm.sections
      : Array.isArray(baseForm?.sections)
        ? baseForm.sections
        : [],
  };
}

function getInitialWorkflowFieldValue(field = {}) {
  if (field.defaultValue !== undefined) return cloneData(field.defaultValue);
  if (field.type === 'multi_select') return [];
  if (field.type === 'boolean') return false;
  return '';
}

function taoWorkflow(config) {
  const patientOutputTemplate = {
    ...BASE_PATIENT_OUTPUT_TEMPLATE,
    ...(config.patientOutputTemplate || {}),
    carePlanByEncounter: {
      ...BASE_PATIENT_OUTPUT_TEMPLATE.carePlanByEncounter,
      ...(config.patientOutputTemplate?.carePlanByEncounter || {}),
    },
  };

  return {
    version: '4.0',
    otaChannel: 'cpw-prod',
    cms: 'Clinical Pathway Workflow Builder',
    compiler: 'React Native Workflow Parser',
    patientOutput: 'HTML / PDF / Zalo / App người bệnh',
    integrationLayer: 'NLP + HIS/EMR bidirectional sync',
    careContinuum: cloneData(BASE_CARE_CONTINUUM),
    hardStops: cloneData(BASE_HARD_STOPS),
    outputChannels: [...BASE_OUTPUT_CHANNELS],
    patientOutputTemplate,
    defaultSelectedComorbidities: config.defaultSelectedComorbidities || [],
    defaultVarianceCode: config.defaultVarianceCode || 'VAR_WORKFLOW_DELAY',
    defaultVarianceReason: config.defaultVarianceReason || 'Người bệnh đang chờ đủ điều kiện HIS nên workflow phải lùi một bước để an toàn.',
    defaultVoiceDraftReason: config.defaultVoiceDraftReason || 'Voice note: workflow phải tạm lùi do người bệnh chưa đủ điều kiện kích hoạt bước tiếp theo trên HIS.',
    ...config,
  };
}

export const WORKFLOW_LIBRARY = [
  taoWorkflow({
    workflowId: 'CPW-HIS-FLOW-20.0',
    workflowCode: 'WF-GENERAL-20',
    workflowName: 'Quản lý quy trình HIS ngoại trú đến nội trú',
    workflowCategory: 'Điều phối chung',
    workflowSummary: 'Workflow mẫu 20 bước dùng cho module quản lý chung, theo dõi người bệnh từ tiếp nhận ngoại trú, quyết định nhập viện, điều trị nội trú đến ra viện.',
    ownerUnit: 'Ban điều phối Clinical Pathway',
    encounterScopes: ['NGOAI_TRU', 'NOI_TRU'],
    defaultEncounterType: 'NGOAI_TRU',
    fetchedLabs: [
      { key: 'cbc_wbc', label: 'Bạch cầu', value: 12.1, unit: 'G/L', goalText: '4.0-10.0', min: 4.0, max: 10.0 },
      { key: 'crp', label: 'CRP', value: 18.4, unit: 'mg/L', goalText: '< 10', max: 10 },
      { key: 'creatinine', label: 'Creatinine', value: 92, unit: 'µmol/L', goalText: '44-106', min: 44, max: 106 },
      { key: 'glucose', label: 'Glucose', value: 7.4, unit: 'mmol/L', goalText: '4.4-7.8', min: 4.4, max: 7.8 },
    ],
    comorbidities: [
      { id: 'BENH_NEN', label: 'Bệnh nền cần theo dõi liên tục' },
      { id: 'NHIEM_TRUNG', label: 'Nhiễm trùng / dấu hiệu toàn thân' },
      { id: 'PHAU_THUAT', label: 'Có khả năng chuyển thủ thuật / phẫu thuật' },
      { id: 'THAI_KY', label: 'Thai kỳ / sản khoa' },
      { id: 'TRE_EM', label: 'Nhi / cần cân nặng chuẩn liều' },
      { id: 'BAO_HIEM_PHUC_TAP', label: 'BHYT / hồ sơ hành chính cần xác minh thêm' },
    ],
    defaultSelectedComorbidities: ['BENH_NEN', 'NHIEM_TRUNG'],
    specialties: {
      DIEU_PHOI: {
        label: 'Điều phối HIS',
        summary: 'Luồng tiếp nhận và đánh giá ban đầu để quyết định người bệnh tiếp tục ngoại trú hay chuyển nội trú.',
        nodes: [
          { stepId: 'OP_REGISTRATION', title: 'Khởi tạo hồ sơ HIS và điều kiện tiếp nhận', type: 'info_node', description: 'Xác minh định danh, BHYT, lý do đến khám và khoa/phòng tiếp nhận ban đầu.' },
          { stepId: 'CLS_GATE', title: 'Kích hoạt cận lâm sàng nền', type: 'conditional_action', orders: ['Mở gói chỉ định cận lâm sàng nền', 'In phiếu điều hướng ngoại trú', 'Gọi điều dưỡng tiếp nhận'], pre_requisite_check: { key: 'identityChecked', question: 'Đã xác minh định danh, BHYT và khoa/phòng tiếp nhận chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_REGISTRATION_GATE' }, references: [{ id: 'flow_1', text: 'HIS Workflow Governance 2026. Registration and Routing.', link: 'https://example.org/his-flow' }] },
          { stepId: 'ADMISSION_GATE', title: 'Quyết định nhập viện / chuyển thủ thuật', type: 'conditional_action', orders: ['Tạo hồ sơ nhập viện', 'Đồng bộ khoa tiếp nhận', 'Kích hoạt checklist bàn giao ca đầu'], pre_requisite_check: { key: 'admissionAccepted', question: 'Đã đủ hồ sơ, giường bệnh và điều kiện kích hoạt bước nội trú chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_ADMISSION_DELAY' }, references: [{ id: 'flow_2', text: 'Admission Governance Bundle 2026.', link: 'https://example.org/admission-bundle' }] },
        ],
      },
      NOI_TRU: {
        label: 'Nội trú',
        summary: 'Luồng điều trị nội trú dùng cho quản trị y lệnh, giao ban điều dưỡng và các điểm chạm giữa các ca.',
        nodes: [
          { stepId: 'IP_ASSESS', title: 'Đánh giá đầu ca nội trú', type: 'info_node', description: 'Tổng hợp diễn tiến, cận lâm sàng mới, chỉ định cần hoàn tất và điểm nghẽn vận hành.' },
          { stepId: 'IP_ORDERSET', title: 'Order set điều trị nội trú theo ca', type: 'conditional_action', orders: ['Push y lệnh theo ca', 'Checklist giao ban điều dưỡng', 'Đồng bộ cảnh báo biến cố'], pre_requisite_check: { key: 'servicePackageApproved', question: 'Đã duyệt gói dịch vụ/y lệnh và khoa tiếp nhận đã xác nhận chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_IP_WORKFLOW' }, references: [{ id: 'flow_3', text: 'Inpatient Workflow Handover 2026.', link: 'https://example.org/ip-handover' }] },
        ],
      },
      RA_VIEN: {
        label: 'Ra viện',
        summary: 'Luồng kết thúc quy trình, sinh đầu ra cho người bệnh và đồng bộ lịch tái khám / CRM chăm sóc sau điều trị.',
        nodes: [
          { stepId: 'DISCHARGE_REVIEW', title: 'Rà soát tiêu chí ra viện', type: 'info_node', description: 'Đối chiếu tiêu chuẩn ra viện, giáo dục người bệnh, giấy tờ bàn giao và lịch tái khám.' },
          { stepId: 'FOLLOW_UP_SYNC', title: 'Đồng bộ tái khám và chăm sóc sau ra viện', type: 'conditional_action', orders: ['In tóm tắt ra viện', 'Đặt lịch tái khám', 'Đồng bộ CRM/Zalo chăm sóc sau ra viện'], pre_requisite_check: { key: 'dischargeCounseled', question: 'Đã tư vấn ra viện và xác nhận lịch tái khám với người bệnh chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_DISCHARGE_READY' }, references: [{ id: 'flow_4', text: 'Continuity of Care 2026. Discharge and Follow-up.', link: 'https://example.org/discharge-followup' }] },
        ],
      },
    },
    patientOutputTemplate: {
      mucTieu: [
        'Điều phối thống nhất người bệnh từ tiếp nhận HIS đến kết thúc quy trình.',
        'Giảm thất lạc thông tin khi chuyển giữa ngoại trú, nội trú và ra viện.',
        'Đảm bảo mỗi điểm chạm đều có checklist và đầu ra tương ứng.',
      ],
      defaultOrders: ['Mở gói điều phối HIS', 'Kích hoạt checklist bàn giao theo ca'],
    },
    defaultVarianceCode: 'VAR_WORKFLOW_DELAY',
    defaultVarianceReason: 'Người bệnh đang chờ đủ kết quả cận lâm sàng và xác nhận giường bệnh nên workflow phải dừng ở bước phân luồng.',
    defaultVoiceDraftReason: 'Voice note: người bệnh chưa đủ điều kiện kích hoạt bước nhập viện vì còn thiếu kết quả cận lâm sàng và xác nhận giường.',
  }),
  taoWorkflow({
    workflowId: 'CPW-SURGERY-OUT-IN-4.0',
    workflowCode: 'WF-SURGERY-OUT-IN',
    workflowName: 'Quy trình phẫu thuật từ khám đến hậu phẫu',
    workflowCategory: 'Ngoại khoa',
    workflowSummary: 'Điều phối một quy trình phẫu thuật chuẩn từ khám tiền phẫu ngoại trú, xác nhận nhập viện, can thiệp phòng mổ đến hậu phẫu và ra viện.',
    ownerUnit: 'Khối Ngoại khoa',
    encounterScopes: ['NGOAI_TRU', 'NOI_TRU'],
    defaultEncounterType: 'NGOAI_TRU',
    fetchedLabs: [
      { key: 'hb', label: 'Hemoglobin', value: 119, unit: 'g/L', goalText: '>= 110', min: 110 },
      { key: 'plt', label: 'Tiểu cầu', value: 240, unit: 'G/L', goalText: '150-400', min: 150, max: 400 },
      { key: 'creatinine', label: 'Creatinine', value: 88, unit: 'µmol/L', goalText: '44-106', min: 44, max: 106 },
      { key: 'inr', label: 'INR', value: 1.0, unit: '', goalText: '0.8-1.2', min: 0.8, max: 1.2 },
    ],
    comorbidities: [
      { id: 'PHAU_THUAT', label: 'Đã có chỉ định phẫu thuật' },
      { id: 'BENH_NEN', label: 'Bệnh nền nội khoa' },
      { id: 'NGUY_CO_ME', label: 'Nguy cơ gây mê / ASA cao' },
      { id: 'NHIEM_TRUNG', label: 'Nghi ngờ nhiễm trùng' },
      { id: 'PHUC_HOI_CHUC_NANG', label: 'Cần kế hoạch phục hồi chức năng' },
    ],
    defaultSelectedComorbidities: ['PHAU_THUAT', 'BENH_NEN'],
    specialties: {
      TIEN_PHAU: {
        label: 'Tiền phẫu',
        summary: 'Đánh giá ngoại trú, hoàn tất hồ sơ tiền mê và quyết định thời điểm nhập viện.',
        nodes: [
          { stepId: 'PREOP_EVAL', title: 'Đánh giá tiền phẫu ngoại trú', type: 'info_node', description: 'Tổng hợp chẩn đoán, ASA, nguy cơ gây mê, hồ sơ BHYT và chỉ định cận lâm sàng trước mổ.' },
          { stepId: 'PREOP_GATE', title: 'Kích hoạt hồ sơ mổ và nhập viện', type: 'conditional_action', orders: ['Mở hồ sơ tiền mê', 'Đặt lịch phòng mổ', 'Tạo hồ sơ nhập viện trước mổ'], pre_requisite_check: { key: 'preOpReviewed', question: 'Đã duyệt hồ sơ tiền phẫu, tiền mê và lịch phòng mổ chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_PREOP_DELAY' }, references: [{ id: 'surg_1', text: 'WHO Safe Surgery 2026. Pre-op Gate.', link: 'https://example.org/safe-surgery' }] },
        ],
      },
      PHONG_MO: {
        label: 'Phòng mổ',
        summary: 'Điều phối người bệnh vào phòng mổ, xác nhận checklist và bàn giao hậu phẫu.',
        nodes: [
          { stepId: 'OR_READY', title: 'Checklist vào phòng mổ', type: 'info_node', description: 'Xác nhận nhịn ăn, consent, kháng sinh dự phòng, định danh và biên bản an toàn phòng mổ.' },
          { stepId: 'POSTOP_HANDOVER', title: 'Bàn giao hậu phẫu', type: 'conditional_action', orders: ['Checklist hậu phẫu', 'Theo dõi dẫn lưu / đau', 'Mở kế hoạch vận động sớm'], pre_requisite_check: { key: 'postOpReviewed', question: 'Đã hoàn tất bàn giao từ phòng mổ sang hồi sức / khoa điều trị chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_POSTOP_FLOW' }, references: [{ id: 'surg_2', text: 'ERAS 2026. Post-op Handover.', link: 'https://example.org/eras-postop' }] },
        ],
      },
      PHUC_HOI: {
        label: 'Hồi phục',
        summary: 'Theo dõi hậu phẫu, phục hồi chức năng và chuẩn hóa đầu ra khi ra viện.',
        nodes: [
          { stepId: 'REHAB_PLAN', title: 'Kế hoạch phục hồi sau mổ', type: 'conditional_action', orders: ['Tư vấn dinh dưỡng hậu phẫu', 'Theo dõi vận động sớm', 'Đặt lịch cắt chỉ / tái khám'], pre_requisite_check: { key: 'rehabPlanApproved', question: 'Đã duyệt kế hoạch phục hồi và lịch tái khám hậu phẫu chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_REHAB_FLOW' }, references: [{ id: 'surg_3', text: 'Recovery Pathway 2026. Rehab Planning.', link: 'https://example.org/recovery-pathway' }] },
        ],
      },
    },
    patientOutputTemplate: {
      mucTieu: [
        'Hoàn tất luồng tiền phẫu, phẫu thuật và hậu phẫu theo một workflow thống nhất.',
        'Bảo đảm mọi bàn giao giữa phòng khám, phòng mổ và khoa điều trị được kiểm soát.',
        'Sinh đầu ra ra viện và lịch tái khám hậu phẫu đầy đủ cho người bệnh.',
      ],
      defaultOrders: ['Checklist tiền phẫu', 'Checklist bàn giao hậu phẫu'],
      carePlanByEncounter: {
        NGOAI_TRU: 'Chuẩn bị hồ sơ tiền phẫu, thực hiện đúng xét nghiệm và theo lịch nhập viện được thông báo.',
        NOI_TRU: 'Theo dõi đau, dấu hiệu sinh tồn, vận động sớm và phối hợp phục hồi chức năng sau mổ.',
      },
    },
    defaultVarianceCode: 'VAR_PREOP_DELAY',
    defaultVarianceReason: 'Ca mổ phải lùi lịch do thiếu xác nhận tiền mê hoặc người bệnh chưa đủ điều kiện nhập viện.',
    defaultVoiceDraftReason: 'Voice note: ca mổ cần lùi một bước vì hồ sơ tiền mê hoặc lịch phòng mổ chưa hoàn tất trên HIS.',
  }),
  taoWorkflow({
    workflowId: 'CPW-HTN-OUTPATIENT-1.0',
    workflowCode: 'WF-HTN-OUTPATIENT',
    workflowName: 'Điều trị ngoại trú tăng huyết áp nguyên phát',
    workflowCategory: 'Nội khoa',
    workflowSummary: 'Clinical Pathway Tăng huyết áp được tổ chức lại thành 5 bước chuẩn hóa: HIS tự đổ dữ liệu, ICD10 nạp List mẫu, flowchart chỉ định, PDF bàn giao và quản lý chất lượng.',
    ownerUnit: 'Khối Nội khoa - Tim mạch',
    encounterScopes: ['NGOAI_TRU'],
    defaultEncounterType: 'NGOAI_TRU',
    careContinuum: [
      { id: 'HTN_TIEP_NHAN', label: 'Tiếp nhận và xác nhận chẩn đoán', hint: 'Đo huyết áp đúng kỹ thuật, xác nhận đủ điều kiện áp dụng pathway và loại trừ tình huống cấp cứu.' },
      { id: 'HTN_DANH_GIA_NGUY_CO', label: 'Đánh giá nguy cơ và HMOD', hint: 'Tầng nguy cơ tim mạch, tổn thương cơ quan đích, yếu tố gợi ý THA thứ phát và bệnh đồng mắc.' },
      { id: 'HTN_KHOI_TRI_DIEU_TRI', label: 'Khởi trị và điều chỉnh thuốc', hint: 'Ưu tiên SPC, phối hợp điều trị lối sống, kiểm soát nguy cơ tim mạch kèm theo.' },
      { id: 'HTN_THEO_DOI_SOM', label: 'Theo dõi sớm và đánh giá mục tiêu', hint: 'Đánh giá lại sau 2-4 tuần, step-up nếu chưa đạt mục tiêu hoặc nghi THA kháng trị.' },
      { id: 'HTN_QUAN_LY_LAU_DAI', label: 'Theo dõi lâu dài và chuyển chuyên khoa', hint: 'Duy trì kiểm soát huyết áp, theo dõi biến chứng sâu và chuyển tuyến khi có chỉ định.' },
    ],
    hardStops: [
      { id: 'PATIENT_ID', label: 'Xác minh đúng người bệnh, đúng trị số huyết áp và đúng thời điểm đo trước khi ra quyết định', critical: true },
      { id: 'HTN_EMERGENCY_RULE_OUT', label: 'Đã loại trừ cơn tăng huyết áp cấp cứu / THA thai kỳ trước khi giữ ở pathway ngoại trú', critical: true },
      { id: 'HTN_LAB_REVIEWED', label: 'Đã rà soát creatinine, điện giải, ECG và xét nghiệm nền trước khi step-up điều trị', critical: true },
      { id: 'HTN_MEDICATION_COUNSELED', label: 'Đã tư vấn thuốc, tác dụng phụ và chống chỉ định đặc biệt của ACEi/ARB/Spironolactone', critical: true },
      { id: 'HTN_HOME_BP_GUIDED', label: 'Đã hướng dẫn HBPM, lịch tái khám và dấu hiệu cần quay lại ngay', critical: true },
    ],
    fetchedLabs: [
      { key: 'creatinine', label: 'Creatinine', value: 96, unit: 'µmol/L', goalText: '44-106', min: 44, max: 106 },
      { key: 'egfr', label: 'eGFR', value: 74, unit: 'mL/phút/1.73m²', goalText: '>= 60', min: 60 },
      { key: 'potassium', label: 'Kali máu', value: 4.3, unit: 'mmol/L', goalText: '3.5-5.1', min: 3.5, max: 5.1 },
      { key: 'ldl_c', label: 'LDL-C', value: 3.0, unit: 'mmol/L', goalText: '< 2.6', max: 2.6 },
      { key: 'uacr', label: 'Albumin niệu / ACR', value: 25, unit: 'mg/g', goalText: '< 30', max: 30 },
    ],
    comorbidities: [
      { id: 'CKD', label: 'Bệnh thận mạn / albumin niệu' },
      { id: 'DM', label: 'Đái tháo đường' },
      { id: 'CVD', label: 'Bệnh tim mạch / đột quỵ đã biết' },
      { id: 'OBESITY', label: 'Béo phì / hội chứng chuyển hóa' },
      { id: 'RESISTANT_HTN', label: 'Nghi THA kháng trị' },
      { id: 'PREGNANCY_RISK', label: 'Thai kỳ / cần loại trừ THA thai kỳ' },
    ],
    defaultSelectedComorbidities: ['CKD', 'OBESITY'],
    specialties: {
      TIEP_CAN: {
        label: 'Tiếp cận chẩn đoán',
        summary: 'Chuẩn hóa đo huyết áp, xác nhận chẩn đoán THA nguyên phát và loại trừ các tình huống cần nhập viện cấp cứu.',
        nodes: [
          { stepId: 'HTN_CONFIRM', title: 'Khẳng định chẩn đoán tăng huyết áp', type: 'conditional_action', orders: ['Chuẩn hóa đo HA phòng khám', 'Khởi tạo theo dõi HBPM/ABPM', 'Mở gói đánh giá nguy cơ tim mạch'], pre_requisite_check: { key: 'identityChecked', question: 'Đã xác minh người bệnh và nhập đúng trị số HA phòng khám / HBPM chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_HTN_DIAG_CONFIRM' }, references: [{ id: 'hta_1', text: 'ESH 2023. Office BP, HBPM and ABPM in hypertension diagnosis.', link: 'https://example.org/esh-2023-hta' }] },
          { stepId: 'HTN_RED_FLAG', title: 'Loại trừ cơn THA cấp cứu và THA thứ phát', type: 'conditional_action', orders: ['Checklist dấu hiệu thần kinh - tim phổi', 'Tầm soát THA thứ phát / thuốc gây tăng HA', 'Kích hoạt chuyển tuyến cấp cứu nếu cần'], pre_requisite_check: { key: 'admissionAccepted', question: 'Đã loại trừ dấu hiệu nhập viện cấp cứu hoặc xác nhận chuyển tuyến phù hợp chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_HTN_RED_FLAG' }, references: [{ id: 'hta_2', text: 'Hypertensive emergency red flags and resistant hypertension workup.', link: 'https://example.org/hta-red-flags' }] },
        ],
      },
      DIEU_TRI: {
        label: 'Điều trị và kiểm soát nguy cơ',
        summary: 'Phối hợp điều trị lối sống, thuốc hạ áp ưu tiên SPC và kiểm soát nguy cơ tim mạch đồng hành.',
        nodes: [
          { stepId: 'HTN_START_THERAPY', title: 'Khởi trị thuốc và lối sống', type: 'conditional_action', orders: ['Tư vấn giảm muối, giảm cân, vận động', 'Kê SPC ACEi/ARB + CCB/Thiazide nếu phù hợp', 'Mở gói xét nghiệm nền creatinine - kali - lipid'], pre_requisite_check: { key: 'servicePackageApproved', question: 'Đã xác nhận chống chỉ định, chức năng thận và kế hoạch điều trị lối sống chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_HTN_START_THERAPY' }, references: [{ id: 'hta_3', text: 'Initial combination therapy and single-pill combinations in hypertension.', link: 'https://example.org/hta-initial-therapy' }] },
          { stepId: 'HTN_STEP_UP', title: 'Đánh giá đạt mục tiêu và step-up điều trị', type: 'conditional_action', orders: ['Đánh giá đạt mục tiêu < 130/80 mmHg', 'Tăng liều hoặc chuyển triple therapy', 'Tầm soát THA kháng trị / chuyển chuyên khoa'], pre_requisite_check: { key: 'rehabPlanApproved', question: 'Đã có kế hoạch tái khám, review tác dụng phụ và xét nghiệm chức năng thận sau step-up chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_HTN_STEP_UP' }, references: [{ id: 'hta_4', text: 'Step-up therapy, resistant hypertension and specialist referral.', link: 'https://example.org/hta-step-up' }] },
        ],
      },
      THEO_DOI: {
        label: 'Theo dõi dài hạn',
        summary: 'Theo dõi mục tiêu huyết áp, biến chứng sâu, giáo dục HBPM và chuyển chuyên khoa khi có chỉ định.',
        nodes: [
          { stepId: 'HTN_FOLLOW_UP', title: 'Theo dõi định kỳ và cận lâm sàng sâu', type: 'conditional_action', orders: ['Lập lịch tái khám 2-4 tuần', 'Theo dõi tổn thương cơ quan đích', 'Đặt chuyên khoa Tim mạch / Thận / Mắt khi cần'], pre_requisite_check: { key: 'dischargeCounseled', question: 'Đã hướng dẫn bệnh nhân đo HA tại nhà, nhận biết red flag và lịch tái khám chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_HTN_FOLLOW_UP' }, references: [{ id: 'hta_5', text: 'HBPM adherence, HMOD surveillance and follow-up intervals.', link: 'https://example.org/hta-followup' }] },
        ],
      },
    },
    clinicalForm: {
      title: 'Phiếu quản lý tăng huyết áp ngoại trú',
      summary: 'Thiết kế từ tài liệu mẫu Clinical Pathway THA nguyên phát, chuyển các bảng hướng dẫn thành form thao tác thực tế ngay trong runtime.',
      sections: [
        {
          id: 'HTN_SCOPE',
          workspace: 'TIEP_NHAN',
          title: 'Bước 1 - Tiếp nhận và sàng lọc điều dưỡng',
          description: 'Điều dưỡng xác nhận thông tin tiếp nhận, kiểm tra tiêu chuẩn áp dụng pathway và các tiêu chí chuyển tuyến / nhập viện nếu có.',
          fields: [
            { id: 'eligibilityConfirmed', label: 'Đủ điều kiện pathway THA ngoại trú', type: 'boolean', defaultValue: true },
            { id: 'outpatientInclusion', label: 'Điều kiện áp dụng', type: 'multi_select', defaultValue: ['OFFICE_BP', 'PRIMARY_HTN'], options: [
              { value: 'OFFICE_BP', label: 'HA phòng khám ≥ 140/90 mmHg' },
              { value: 'HOME_BP', label: 'HBPM ≥ 135/85 mmHg hoặc ABPM phù hợp' },
              { value: 'PRIMARY_HTN', label: 'Định hướng THA nguyên phát chưa cần nhập viện cấp cứu' },
              { value: 'FOLLOW_UP_CASE', label: 'Người bệnh THA đang theo dõi cần đánh giá lại mục tiêu' },
            ] },
            { id: 'exclusionFlags', label: 'Loại trừ khỏi pathway ngoại trú', type: 'multi_select', defaultValue: [], options: [
              { value: 'HTN_EMERGENCY', label: 'Nghi cơn THA cấp cứu / tổn thương cơ quan đích cấp' },
              { value: 'PREGNANCY', label: 'Thai kỳ / nghi THA thai kỳ' },
              { value: 'SECONDARY_COMPLEX', label: 'Nghi THA thứ phát phức tạp cần nhập viện' },
            ] },
            { id: 'admissionCriteria', label: 'Tiêu chuẩn nhập viện / chuyển tuyến', type: 'multi_select', defaultValue: [], options: [
              { value: 'EMERGENCY_BP', label: 'HA rất cao kèm triệu chứng thần kinh / tim phổi' },
              { value: 'ORGAN_DAMAGE', label: 'Nghi tổn thương cơ quan đích cấp' },
              { value: 'PREGNANCY_ADMIT', label: 'THA thai kỳ / tiền sản giật' },
              { value: 'SECONDARY_COMPLEX', label: 'Nghi THA thứ phát phức tạp cần nhập viện' },
            ] },
          ],
        },
        {
          id: 'HTN_INITIAL_ASSESSMENT',
          workspace: 'TIEP_NHAN',
          title: 'Bước 1 - Sàng lọc điều dưỡng ban đầu',
          description: 'Nhập nhanh sinh hiệu, cân đo, đau, té ngã, nguy cơ tự tử và sàng lọc dinh dưỡng tại thời điểm tiếp nhận.',
          fields: [
            { id: 'officeBp', label: 'HA phòng khám (mmHg)', type: 'text', defaultValue: '152/96', placeholder: 'Ví dụ 152/96' },
            { id: 'homeBp', label: 'HA HBPM / ABPM (mmHg)', type: 'text', defaultValue: '138/86', placeholder: 'Ví dụ 138/86' },
            { id: 'hmodFindings', label: 'Tổn thương cơ quan đích / HMOD', type: 'multi_select', defaultValue: ['LVH'], options: [
              { value: 'LVH', label: 'Phì đại thất trái / ECG bất thường' },
              { value: 'CKD', label: 'CKD / albumin niệu' },
              { value: 'RETINOPATHY', label: 'Bệnh võng mạc do THA' },
              { value: 'CEREBROVASCULAR', label: 'Tiền sử đột quỵ / TIA' },
              { value: 'HF', label: 'Suy tim / bệnh tim thiếu máu cục bộ' },
            ] },
            { id: 'secondaryCauseFlags', label: 'Gợi ý THA thứ phát', type: 'multi_select', defaultValue: ['DRUG_INDUCED'], options: [
              { value: 'RESISTANT', label: 'THA kháng trị' },
              { value: 'EARLY_ONSET', label: 'Khởi phát trẻ tuổi / diễn tiến nhanh' },
              { value: 'HYPOKALEMIA', label: 'Hạ kali máu gợi ý cường aldosterone' },
              { value: 'RENAL_ARTERY', label: 'Nghi hẹp động mạch thận' },
              { value: 'DRUG_INDUCED', label: 'Thuốc / chất làm tăng huyết áp' },
            ] },
            { id: 'emergencyFlags', label: 'Dấu hiệu cần nhập viện cấp cứu', type: 'multi_select', defaultValue: [], options: [
              { value: 'NEURO', label: 'Lú lẫn, co giật, hôn mê, đột quỵ' },
              { value: 'CHEST', label: 'Đau ngực, suy tim cấp, phù phổi' },
              { value: 'RENAL', label: 'Suy thận cấp / thiểu niệu' },
              { value: 'FUNDUS', label: 'Bệnh võng mạc ác tính / nhìn mờ cấp' },
            ] },
            { id: 'initialNotes', label: 'Bệnh sử trọng điểm', type: 'textarea', defaultValue: 'Ghi rõ thời điểm phát hiện THA, thuốc đã dùng, mức độ đáp ứng, tuân thủ điều trị, tác dụng phụ và các yếu tố thúc đẩy tăng huyết áp.' },
          ],
        },
        {
          id: 'HTN_DIAGNOSTIC_FLOW',
          workspace: 'CHAN_DOAN',
          title: 'Bước 2 - Chẩn đoán ICD10 và nạp List mẫu',
          description: 'Bác sĩ chọn ICD10, hệ thống ánh xạ sang pathway THA và mở Stick Box khám lâm sàng, mục tiêu điều trị, phân tầng mức độ.',
          fields: [
            { id: 'icd10Mapping', label: 'Ánh xạ ICD10', type: 'single_select', defaultValue: 'I10', options: [
              { value: 'I10', label: 'I10 - Tăng huyết áp nguyên phát' },
              { value: 'I11', label: 'I11 - Tăng huyết áp có bệnh tim' },
              { value: 'I12', label: 'I12 - Tăng huyết áp có bệnh thận' },
              { value: 'I13', label: 'I13 - Tăng huyết áp có tim và thận' },
              { value: 'I15', label: 'I15 - Tăng huyết áp thứ phát' },
            ] },
            { id: 'targetProfile', label: 'Mục tiêu huyết áp', type: 'single_select', defaultValue: 'ESH_STANDARD', options: [
              { value: 'ESH_STANDARD', label: 'ESH 2023: <130/80 mmHg nếu dung nạp; ≥80 tuổi: 130-139/70-79 mmHg' },
              { value: 'KDIGO_CKD', label: 'KDIGO 2024: cân nhắc HATT <120 mmHg nếu có CKD và dung nạp' },
            ] },
            { id: 'htaGrade', label: 'Phân độ THA', type: 'single_select', defaultValue: 'GRADE_2', options: [
              { value: 'GRADE_1', label: 'Độ 1' },
              { value: 'GRADE_2', label: 'Độ 2' },
              { value: 'GRADE_3', label: 'Độ 3' },
              { value: 'ISOLATED_SYSTOLIC', label: 'THA tâm thu đơn độc' },
            ] },
            { id: 'cvRisk', label: 'Phân tầng nguy cơ tim mạch', type: 'single_select', defaultValue: 'HIGH', options: [
              { value: 'LOW', label: 'Thấp' },
              { value: 'MODERATE', label: 'Trung bình' },
              { value: 'HIGH', label: 'Cao' },
              { value: 'VERY_HIGH', label: 'Rất cao' },
            ] },
            { id: 'confirmMethod', label: 'Phương thức xác nhận chẩn đoán', type: 'multi_select', defaultValue: ['OFFICE_STANDARD', 'HBPM'], options: [
              { value: 'OFFICE_STANDARD', label: 'Đo HA phòng khám chuẩn hóa' },
              { value: 'HBPM', label: 'Theo dõi huyết áp tại nhà (HBPM)' },
              { value: 'ABPM', label: 'Đo huyết áp lưu động 24 giờ (ABPM)' },
              { value: 'WHITE_COAT', label: 'Loại trừ THA áo choàng trắng' },
              { value: 'MASKED', label: 'Tầm soát THA ẩn giấu' },
            ] },
            { id: 'clinicalCheckpoints', label: 'Stick Box khám chuyên biệt', type: 'multi_select', defaultValue: ['HISTORY', 'DRUG_HISTORY', 'SECONDARY_CAUSE'], options: [
              { value: 'HISTORY', label: 'Khai thác bệnh sử THA và thời điểm phát hiện' },
              { value: 'DRUG_HISTORY', label: 'Rà soát thuốc đã dùng và đáp ứng điều trị' },
              { value: 'SECONDARY_CAUSE', label: 'Đánh giá gợi ý THA thứ phát' },
              { value: 'HMOD_REVIEW', label: 'Đối chiếu HMOD và biến chứng tim mạch' },
              { value: 'HOME_BP_EDU', label: 'Hướng dẫn theo dõi HA tại nhà' },
            ] },
          ],
        },
        {
          id: 'HTN_SAFETY',
          workspace: 'CHAN_DOAN',
          title: 'Bước 2 - Stick Box an toàn JCI và checklist thực thi',
          description: 'Bác sĩ và điều dưỡng chỉ cần tick các điểm kiểm soát an toàn, checklist thực thi và các lưu ý trước khi sang bước chỉ định.',
          fields: [
            { id: 'jciSafety', label: 'Điểm kiểm soát an toàn JCI', type: 'multi_select', defaultValue: ['PATIENT_ID', 'BP_CONFIRM', 'RED_FLAG_RULE_OUT'], options: [
              { value: 'PATIENT_ID', label: 'Đúng người bệnh, đúng hồ sơ, đúng mã HIS' },
              { value: 'BP_CONFIRM', label: 'Đo lại HA đúng kỹ thuật trước quyết định lâm sàng' },
              { value: 'RED_FLAG_RULE_OUT', label: 'Đã loại trừ THA cấp cứu / THA thai kỳ' },
              { value: 'DRUG_CONTRA', label: 'Đã kiểm tra chống chỉ định thuốc chính' },
              { value: 'HANDOFF_NOTE', label: 'Đã ghi chú bàn giao lâm sàng nếu cần chuyển tuyến' },
            ] },
            { id: 'executionChecklist', label: 'Checklist thực thi dành cho BS/ĐD', type: 'multi_select', defaultValue: ['ICD10_SET', 'FORM_LOADED', 'NURSE_REVIEW'], options: [
              { value: 'ICD10_SET', label: 'Đã chọn ICD10 và nạp đúng List mẫu' },
              { value: 'FORM_LOADED', label: 'Đã mở biểu mẫu khám chuyên biệt THA' },
              { value: 'NURSE_REVIEW', label: 'Điều dưỡng đã rà soát sinh hiệu và tiền sử dị ứng' },
              { value: 'LAB_BASELINE', label: 'Đã kiểm tra xét nghiệm nền gần nhất' },
              { value: 'PATIENT_EDU', label: 'Đã giải thích mục tiêu điều trị cho người bệnh' },
            ] },
            { id: 'drugSafetyChecks', label: 'Điểm kiểm an toàn thuốc', type: 'multi_select', defaultValue: ['RENAL', 'POTASSIUM', 'COUNSELING'], options: [
              { value: 'PREGNANCY', label: 'Loại trừ chống chỉ định thai kỳ với ACEi/ARB' },
              { value: 'RENAL', label: 'Đã rà soát creatinine / eGFR' },
              { value: 'POTASSIUM', label: 'Đã rà soát kali máu' },
              { value: 'INTERACTION', label: 'Đã kiểm tra tương tác thuốc / thuốc làm tăng HA' },
              { value: 'COUNSELING', label: 'Đã dặn dò tác dụng phụ và red flag' },
            ] },
          ],
        },
        {
          id: 'HTN_TREATMENT_PLAN',
          workspace: 'CHI_DINH',
          title: 'Bước 3 - Chỉ định cận lâm sàng, thuốc và dịch vụ',
          description: 'Flowchart hiển thị khuyến cáo điều trị theo giai đoạn; bác sĩ chọn Order Set, dịch vụ và xem popup chi tiết mà không rời luồng làm việc.',
          fields: [
            { id: 'workflowStep', label: 'Giai đoạn xử trí hiện tại', type: 'single_select', defaultValue: 'STEP_2', options: [
              { value: 'STEP_1', label: 'Bước 1 - Khẳng định chẩn đoán và tầng nguy cơ' },
              { value: 'STEP_2', label: 'Bước 2 - Điều trị lối sống và huấn luyện HBPM' },
              { value: 'STEP_3', label: 'Bước 3 - Điều trị thuốc ưu tiên SPC' },
              { value: 'STEP_4', label: 'Bước 4 - Theo dõi, đánh giá mục tiêu và step-up' },
            ] },
            { id: 'requiredLabs', label: 'Cận lâm sàng và dịch vụ cần chỉ định', type: 'multi_select', defaultValue: ['CREATININE', 'ELECTROLYTES', 'LIPID', 'ECG'], options: [
              { value: 'CREATININE', label: 'Creatinine / eGFR' },
              { value: 'ELECTROLYTES', label: 'Điện giải đồ (Na/K)' },
              { value: 'GLUCOSE', label: 'Glucose / HbA1c' },
              { value: 'LIPID', label: 'Lipid máu' },
              { value: 'UACR', label: 'Albumin niệu / ACR' },
              { value: 'ECG', label: 'ECG tầm soát HMOD' },
              { value: 'FUNDUS', label: 'Khám đáy mắt khi nghi tổn thương võng mạc' },
            ] },
            { id: 'lifestyleInterventions', label: 'Can thiệp lối sống', type: 'multi_select', defaultValue: ['LOW_SALT', 'EXERCISE', 'HBPM_TRAINING'], options: [
              { value: 'LOW_SALT', label: 'Giảm muối < 5g/ngày' },
              { value: 'WEIGHT_LOSS', label: 'Giảm cân nếu thừa cân / béo phì' },
              { value: 'EXERCISE', label: 'Vận động tối thiểu 150 phút/tuần' },
              { value: 'STOP_SMOKING', label: 'Ngưng thuốc lá' },
              { value: 'LIMIT_ALCOHOL', label: 'Hạn chế rượu bia' },
              { value: 'HBPM_TRAINING', label: 'Huấn luyện đo HA tại nhà' },
            ] },
            { id: 'medicationStep', label: 'Bậc điều trị thuốc', type: 'single_select', defaultValue: 'STEP_1_SPC', options: [
              { value: 'STEP_1_SPC', label: 'Bước 1 - SPC ACEi/ARB + CCB hoặc Thiazide-like' },
              { value: 'STEP_2_TRIPLE', label: 'Bước 2 - Triple therapy' },
              { value: 'STEP_3_MRA', label: 'Bước 3 - Thêm Spironolactone / MRA' },
              { value: 'INDIVIDUALIZED', label: 'Cá thể hóa do CKD, suy tim hoặc người cao tuổi' },
            ] },
            { id: 'medicationClasses', label: 'Nhóm thuốc đang chọn', type: 'multi_select', defaultValue: ['ARB', 'CCB'], options: [
              { value: 'ACEI', label: 'ACEi' },
              { value: 'ARB', label: 'ARB' },
              { value: 'CCB', label: 'CCB' },
              { value: 'THIAZIDE', label: 'Thiazide-like diuretic' },
              { value: 'BETA_BLOCKER', label: 'Beta-blocker khi có chỉ định' },
              { value: 'MRA', label: 'Kháng Aldosterone / MRA' },
            ] },
            { id: 'lipidManagement', label: 'Kiểm soát nguy cơ tim mạch đồng hành', type: 'multi_select', defaultValue: ['STATIN'], options: [
              { value: 'STATIN', label: 'Statin nếu nguy cơ tim mạch cao' },
              { value: 'ANTIPLATELET', label: 'Aspirin / kháng kết tập khi có chỉ định rõ' },
              { value: 'DM_CONTROL', label: 'Kiểm soát đái tháo đường' },
              { value: 'RENAL_PROTECTION', label: 'Chiến lược bảo vệ thận' },
            ] },
            { id: 'serviceDetailFocus', label: 'Mở xem chi tiết từ dịch vụ', type: 'single_select', defaultValue: 'HBPM_GUIDE', options: [
              { value: 'HBPM_GUIDE', label: 'Popup hướng dẫn đo HA tại nhà đúng chuẩn' },
              { value: 'SPC_EBM', label: 'Trích dẫn EBM cho ưu tiên SPC' },
              { value: 'CKD_ALERT', label: 'Lưu ý chọn thuốc khi có CKD / tăng kali máu' },
              { value: 'RESISTANT_PATH', label: 'Luồng đánh giá THA kháng trị / chuyển chuyên khoa' },
            ] },
            { id: 'referralDestinations', label: 'Chuyển chuyên khoa khi cần', type: 'multi_select', defaultValue: [], options: [
              { value: 'CARDIOLOGY', label: 'Tim mạch' },
              { value: 'NEPHROLOGY', label: 'Thận niệu' },
              { value: 'ENDOCRINE', label: 'Nội tiết' },
              { value: 'OPHTHALMOLOGY', label: 'Mắt' },
            ] },
            { id: 'contraindicationNotes', label: 'Lưu ý an toàn thuốc', type: 'textarea', defaultValue: 'Theo dõi ho khan do ACEi, tăng kali máu, creatinine sau khởi trị / step-up; tránh ACEi/ARB ở thai kỳ, lưu ý phù chân do CCB và vú to ở nam với Spironolactone.' },
          ],
        },
        {
          id: 'HTN_FOLLOW_UP',
          workspace: 'PDF',
          title: 'Bước 4 - Tổng hợp hồ sơ PDF và hướng dẫn sau khám',
          description: 'Biên dịch các Stick Box, chỉ định và hướng dẫn thành hồ sơ PDF hợp lệ; đồng thời sinh Patient Output cho người bệnh.',
          fields: [
            { id: 'homeBpTraining', label: 'Đã hướng dẫn HBPM cho người bệnh', type: 'boolean', defaultValue: true },
            { id: 'adherencePlan', label: 'Biện pháp tăng tuân thủ', type: 'multi_select', defaultValue: ['SPC', 'PRINT_PLAN', 'REMINDER'], options: [
              { value: 'SPC', label: 'Ưu tiên single-pill combination để giảm pill burden' },
              { value: 'PRINT_PLAN', label: 'In kế hoạch thuốc / checklist tái khám' },
              { value: 'REMINDER', label: 'Nhắc tái khám qua tổng đài / CRM' },
              { value: 'DIGITAL', label: 'Theo dõi qua Zalo / App người bệnh' },
            ] },
            { id: 'followUpInterval', label: 'Mốc tái khám', type: 'single_select', defaultValue: 'FOLLOW_2_4_WEEKS', options: [
              { value: 'FOLLOW_2_4_WEEKS', label: '2-4 tuần sau khởi trị / chỉnh liều' },
              { value: 'FOLLOW_4_6_WEEKS', label: '4-6 tuần nếu ổn định tương đối' },
              { value: 'FOLLOW_3_MONTHS', label: '3 tháng khi đã kiểm soát ổn định' },
              { value: 'FOLLOW_URGENT', label: 'Đánh giá gấp / nhập viện / cấp cứu ngay' },
            ] },
            { id: 'targetAchievement', label: 'Mức đạt mục tiêu huyết áp', type: 'single_select', defaultValue: 'NOT_AT_TARGET', options: [
              { value: 'AT_TARGET', label: 'Đã đạt mục tiêu' },
              { value: 'NOT_AT_TARGET', label: 'Chưa đạt, cần tăng liều / phối hợp thuốc' },
              { value: 'RESISTANT', label: 'Nghi THA kháng trị, cần đánh giá nguyên nhân' },
            ] },
            { id: 'nextActions', label: 'Hành động tiếp theo', type: 'multi_select', defaultValue: ['TITRATE', 'HBPM_REVIEW'], options: [
              { value: 'TITRATE', label: 'Tăng liều / đổi SPC' },
              { value: 'TRIPLE_THERAPY', label: 'Chuyển triple therapy' },
              { value: 'HBPM_REVIEW', label: 'Xem lại nhật ký HBPM / ABPM' },
              { value: 'SECONDARY_SCREEN', label: 'Tầm soát THA thứ phát' },
              { value: 'SPECIALIST_REFERRAL', label: 'Chuyển chuyên khoa' },
              { value: 'ADMIT', label: 'Nhập viện / cấp cứu' },
            ] },
            { id: 'patientLeafletItems', label: 'Nội dung bắt buộc trên bản in bệnh nhân', type: 'multi_select', defaultValue: ['MED_GUIDE', 'RED_FLAGS', 'FOLLOW_UP_CARD'], options: [
              { value: 'MED_GUIDE', label: 'Hướng dẫn dùng thuốc' },
              { value: 'RED_FLAGS', label: 'Cảnh báo cấp cứu' },
              { value: 'FOLLOW_UP_CARD', label: 'Phiếu tái khám / lịch hẹn' },
              { value: 'LIFESTYLE', label: 'Khuyến cáo lối sống và HBPM' },
            ] },
            { id: 'followupNotes', label: 'Kế hoạch theo dõi', type: 'textarea', defaultValue: 'Đánh giá lại huyết áp mục tiêu, tác dụng phụ thuốc, chức năng thận, kali máu và mức độ tuân thủ sau 2-4 tuần.' },
          ],
        },
        {
          id: 'HTN_QUALITY',
          workspace: 'QLCL',
          title: 'Bước 5 - KPI, variance và audit chất lượng',
          description: 'Theo dõi KPI của từng ca THA, lý do lệch phác đồ, tài liệu tham khảo EBM và dữ liệu audit để đẩy lên dashboard quản trị.',
          fields: [
            { id: 'qualityKpiFocus', label: 'Nhóm KPI cần theo dõi', type: 'multi_select', defaultValue: ['TARGET_BP', 'READMISSION', 'FOLLOW_UP'], options: [
              { value: 'TARGET_BP', label: 'Tỷ lệ đạt mục tiêu huyết áp' },
              { value: 'READMISSION', label: 'Tỷ lệ tái nhập viện / cấp cứu lại' },
              { value: 'FOLLOW_UP', label: 'Tuân thủ tái khám đúng hẹn' },
              { value: 'LOS', label: 'Số ngày nằm viện khi phải nhập viện' },
              { value: 'ADHERENCE', label: 'Tuân thủ điều trị và HBPM' },
            ] },
            { id: 'varianceTrigger', label: 'Lý do cần ghi nhận variance nếu lệch phác đồ', type: 'multi_select', defaultValue: ['CLINICAL_CHANGE'], options: [
              { value: 'CLINICAL_CHANGE', label: 'Diễn tiến lâm sàng thay đổi' },
              { value: 'DRUG_INTOLERANCE', label: 'Không dung nạp thuốc / ADR' },
              { value: 'PATIENT_REQUEST', label: 'Người bệnh từ chối / thay đổi kế hoạch' },
              { value: 'RESOURCE', label: 'Thiếu thuốc / thiếu dịch vụ / nguồn lực' },
            ] },
            { id: 'auditNotes', label: 'Ghi chú audit / triển khai', type: 'textarea', defaultValue: 'Ca bệnh được lưu vết đầy đủ để đồng bộ về Dashboard Quản trị chất lượng và phục vụ audit nội bộ Clinical Pathway.' },
          ],
        },
      ],
    },
    patientOutputTemplate: {
      mucTieu: [
        'Đạt huyết áp mục tiêu theo ESH 2023 hoặc cá thể hóa theo bệnh đồng mắc.',
        'Chuẩn hóa luồng chẩn đoán, khởi trị, step-up và theo dõi biến chứng sâu của THA nguyên phát ngoại trú.',
        'Tăng khả năng tự theo dõi HBPM và tuân thủ thuốc nhờ kế hoạch đầu ra rõ ràng.',
      ],
      defaultOrders: ['Khởi tạo HBPM/ABPM', 'Checklist điều trị lối sống', 'Kê SPC phù hợp và hẹn tái khám'],
      carePlanByEncounter: {
        NGOAI_TRU: 'Thực hiện đúng phác đồ điều trị THA ngoại trú, đo huyết áp tại nhà theo hướng dẫn và tái khám đúng mốc để đạt mục tiêu huyết áp.',
      },
      loiKhuyen: 'Uống thuốc đều, đo HA tại nhà đúng kỹ thuật, mang sổ HBPM và quay lại sớm nếu đau ngực, khó thở, yếu liệt hoặc HA tăng rất cao kèm triệu chứng.',
      taiKham: 'Tái khám sau 2-4 tuần khi mới khởi trị hoặc chỉnh liều; rút ngắn nếu có tác dụng phụ hoặc nghi THA kháng trị.',
      emergencyBox: 'Đến cấp cứu ngay nếu đau ngực, khó thở, yếu liệt, lú lẫn, co giật, nhìn mờ cấp hoặc huyết áp tăng rất cao kèm triệu chứng thần kinh / tim phổi.',
    },
    defaultVarianceCode: 'VAR_HTN_FOLLOW_UP',
    defaultVarianceReason: 'Người bệnh THA chưa đạt mục tiêu huyết áp hoặc xuất hiện dấu hiệu nghi THA kháng trị nên phải đổi nhánh theo dõi / chuyển chuyên khoa.',
    defaultVoiceDraftReason: 'Voice note: người bệnh THA chưa đạt mục tiêu, cần step-up điều trị và đánh giá nguyên nhân kháng trị trước khi tiếp tục pathway ngoại trú.',
  }),
  taoWorkflow({
    workflowId: 'CPW-MATERNITY-OUT-IN-4.0',
    workflowCode: 'WF-MATERNITY-OUT-IN',
    workflowName: 'Quy trình sản khoa từ khám thai đến sau sinh',
    workflowCategory: 'Sản khoa',
    workflowSummary: 'Workflow quản lý thai kỳ nguy cơ, nhập viện sinh, chăm sóc sau sinh và theo dõi mẹ bé theo cùng một module.',
    ownerUnit: 'Khối Sản - Sơ sinh',
    encounterScopes: ['NGOAI_TRU', 'NOI_TRU'],
    defaultEncounterType: 'NGOAI_TRU',
    fetchedLabs: [
      { key: 'hgb', label: 'Hemoglobin', value: 112, unit: 'g/L', goalText: '>= 110', min: 110 },
      { key: 'protein_niure', label: 'Protein niệu', value: 0.12, unit: 'g/L', goalText: '< 0.3', max: 0.3 },
      { key: 'glucose', label: 'Glucose', value: 6.2, unit: 'mmol/L', goalText: '< 7.8', max: 7.8 },
      { key: 'platelet', label: 'Tiểu cầu', value: 215, unit: 'G/L', goalText: '150-400', min: 150, max: 400 },
    ],
    comorbidities: [
      { id: 'THAI_KY', label: 'Thai kỳ nguy cơ cần theo dõi sát' },
      { id: 'NHIEM_TRUNG', label: 'Nhiễm trùng / vỡ ối / sốt' },
      { id: 'BENH_NEN', label: 'Bệnh nền nội khoa của mẹ' },
      { id: 'TRE_EM', label: 'Cần phối hợp sơ sinh' },
    ],
    defaultSelectedComorbidities: ['THAI_KY'],
    specialties: {
      KHAM_THAI: {
        label: 'Khám thai',
        summary: 'Theo dõi ngoại trú, phát hiện thai kỳ nguy cơ và quyết định nhập viện theo đúng thời điểm.',
        nodes: [
          { stepId: 'OB_TRIAGE', title: 'Sàng lọc thai kỳ nguy cơ', type: 'info_node', description: 'Tổng hợp tuổi thai, tim thai, huyết áp, đường huyết, dấu hiệu tiền sản giật và kế hoạch sinh.' },
          { stepId: 'OB_ADMISSION', title: 'Kích hoạt nhập viện sản khoa', type: 'conditional_action', orders: ['Tạo hồ sơ nhập viện sản', 'Đồng bộ monitoring', 'Mời ekip sơ sinh nếu cần'], pre_requisite_check: { key: 'fetalMonitoringChecked', question: 'Đã ghi nhận tim thai/CTG và chỉ định nhập viện chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_OB_ADMISSION' }, references: [{ id: 'ob_1', text: 'ACOG 2026. Maternity Admission Bundle.', link: 'https://example.org/acog-maternity' }] },
        ],
      },
      SAN_KHOA: {
        label: 'Điều trị sản',
        summary: 'Theo dõi mẹ thai trong nội trú, chuyển dạ, can thiệp sinh và bàn giao sau sinh.',
        nodes: [
          { stepId: 'LABOR_FLOW', title: 'Điều phối chuyển dạ / can thiệp sinh', type: 'conditional_action', orders: ['Checklist chuyển dạ', 'Đồng bộ ekip đỡ sinh', 'Chuẩn bị bàn giao mẹ bé sau sinh'], pre_requisite_check: { key: 'servicePackageApproved', question: 'Đã xác nhận kế hoạch chuyển dạ hoặc can thiệp sinh với ekip trực chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_LABOR_FLOW' }, references: [{ id: 'ob_2', text: 'Labor Governance 2026.', link: 'https://example.org/labor-governance' }] },
        ],
      },
      SAU_SINH: {
        label: 'Sau sinh',
        summary: 'Bàn giao mẹ bé, giáo dục sau sinh và sắp lịch tái khám cho cả mẹ và trẻ.',
        nodes: [
          { stepId: 'POSTPARTUM_OUTPUT', title: 'Đầu ra sau sinh và tái khám', type: 'conditional_action', orders: ['Tư vấn mẹ bé', 'Đặt lịch tái khám sau sinh', 'Đồng bộ CRM chăm sóc mẹ và bé'], pre_requisite_check: { key: 'dischargeCounseled', question: 'Đã tư vấn sau sinh và xác nhận lịch tái khám cho mẹ bé chưa?', required: true, fail_action: 'block_order' }, variance: { allowed: true, require_reason: true, sync_to_emr_code: 'VAR_POSTPARTUM_FLOW' }, references: [{ id: 'ob_3', text: 'Postpartum Follow-up 2026.', link: 'https://example.org/postpartum' }] },
        ],
      },
    },
    patientOutputTemplate: {
      mucTieu: [
        'Theo dõi thai kỳ nguy cơ và các điểm quyết định nhập viện / sinh trong một workflow duy nhất.',
        'Giảm sai lệch khi chuyển giữa khám thai, nội trú sản và chăm sóc sau sinh.',
        'Đảm bảo mẹ và bé đều có đầu ra và lịch theo dõi tiếp tục sau sinh.',
      ],
      defaultOrders: ['Checklist khám thai nguy cơ', 'Checklist sau sinh và bàn giao mẹ bé'],
      carePlanByEncounter: {
        NGOAI_TRU: 'Theo dõi đúng lịch khám thai, thực hiện đủ cận lâm sàng và quay lại ngay khi có dấu hiệu bất thường.',
        NOI_TRU: 'Theo dõi sát mẹ và thai, phối hợp điều dưỡng - bác sĩ - sơ sinh và chuẩn bị đầu ra sau sinh đầy đủ.',
      },
    },
    defaultVarianceCode: 'VAR_OB_ADMISSION',
    defaultVarianceReason: 'Người bệnh phải thay đổi nhánh quy trình do diễn tiến thai kỳ hoặc cần theo dõi thêm trước khi nhập viện.',
    defaultVoiceDraftReason: 'Voice note: quy trình sản khoa phải đổi nhánh do cần theo dõi thêm CTG và đánh giá lại chỉ định nhập viện.',
  }),
];

export const DEFAULT_WORKFLOW_ID = 'CPW-HIS-FLOW-20.0';

export function inferWorkflowIdFromPatient(patient = {}) {
  const khoaPhong = chuanHoaText(patient.khoaPhong || patient.khoaDuKienNhap || '');
  const lyDoKham = chuanHoaText(patient.lyDoKham || patient.chanDoan || patient.chanDoanRaVien || '');
  const icd10 = chuanHoaText(patient.icd10 || '');
  const loaiTiepNhan = chuanHoaText(patient.loaiTiepNhan || '');

  if (
    khoaPhong.includes('san')
    || khoaPhong.includes('phu')
    || lyDoKham.includes('thai')
    || lyDoKham.includes('chuyen da')
    || lyDoKham.includes('sau sinh')
    || icd10.startsWith('o')
  ) {
    return 'CPW-MATERNITY-OUT-IN-4.0';
  }

  if (
    khoaPhong.includes('ngoai')
    || khoaPhong.includes('phau thuat')
    || khoaPhong.includes('phong mo')
    || lyDoKham.includes('phau thuat')
    || lyDoKham.includes('hau phau')
    || lyDoKham.includes('tien phau')
    || icd10.startsWith('s')
    || icd10.startsWith('t')
  ) {
    return 'CPW-SURGERY-OUT-IN-4.0';
  }

  if (
    lyDoKham.includes('tang huyet ap')
    || lyDoKham.includes('tang ha')
    || lyDoKham.includes('cao huyet ap')
    || icd10.startsWith('i10')
    || icd10.startsWith('i11')
    || icd10.startsWith('i12')
    || icd10.startsWith('i13')
    || icd10.startsWith('i15')
  ) {
    return 'CPW-HTN-OUTPATIENT-1.0';
  }

  if (loaiTiepNhan.includes('noi') || loaiTiepNhan.includes('ngoai')) {
    return 'CPW-HIS-FLOW-20.0';
  }

  return DEFAULT_WORKFLOW_ID;
}

export function layDanhMucWorkflow() {
  return WORKFLOW_LIBRARY.map((item) => ({
    id: item.workflowId,
    code: item.workflowCode,
    name: item.workflowName,
    category: item.workflowCategory,
    summary: item.workflowSummary,
    encounterScopes: item.encounterScopes,
    ownerUnit: item.ownerUnit,
  }));
}

export function layTemplateWorkflow(workflowId = DEFAULT_WORKFLOW_ID) {
  const found = WORKFLOW_LIBRARY.find((item) => item.workflowId === workflowId);
  return cloneData(found || WORKFLOW_LIBRARY[0]);
}

export function normalizeWorkflowTemplate(rawTemplate = {}, fallbackTemplate = layTemplateWorkflow(DEFAULT_WORKFLOW_ID)) {
  const source = rawTemplate && typeof rawTemplate === 'object' ? rawTemplate : {};
  const normalized = {
    ...fallbackTemplate,
    ...source,
  };

  normalized.workflowId = source.workflowId || source.pathwayId || fallbackTemplate.workflowId;
  normalized.workflowCode = source.workflowCode || source.pathwayCode || fallbackTemplate.workflowCode;
  normalized.workflowName = source.workflowName || source.pathwayName || source.name || fallbackTemplate.workflowName;
  normalized.workflowCategory = source.workflowCategory || source.category || fallbackTemplate.workflowCategory;
  normalized.workflowSummary = source.workflowSummary || source.summary || source.pathwaySummary || fallbackTemplate.workflowSummary;
  normalized.encounterScopes = Array.isArray(source.encounterScopes) && source.encounterScopes.length > 0 ? source.encounterScopes : fallbackTemplate.encounterScopes;
  normalized.defaultEncounterType = source.defaultEncounterType || source.encounterType || fallbackTemplate.defaultEncounterType;
  normalized.ownerUnit = source.ownerUnit || source.departmentOwner || fallbackTemplate.ownerUnit;
  normalized.careContinuum = Array.isArray(source.careContinuum) && source.careContinuum.length > 0
    ? source.careContinuum
    : Array.isArray(source.careJourney) && source.careJourney.length > 0
      ? source.careJourney
      : fallbackTemplate.careContinuum;
  normalized.hardStops = Array.isArray(source.hardStops) && source.hardStops.length > 0
    ? source.hardStops
    : Array.isArray(source.safeStops) && source.safeStops.length > 0
      ? source.safeStops
      : fallbackTemplate.hardStops;
  normalized.outputChannels = Array.isArray(source.outputChannels) && source.outputChannels.length > 0
    ? source.outputChannels
    : fallbackTemplate.outputChannels;
  normalized.fetchedLabs = Array.isArray(source.fetchedLabs) && source.fetchedLabs.length > 0
    ? source.fetchedLabs
    : Array.isArray(source.labs) && source.labs.length > 0
      ? source.labs
      : fallbackTemplate.fetchedLabs;
  normalized.comorbidities = Array.isArray(source.comorbidities) && source.comorbidities.length > 0
    ? source.comorbidities
    : fallbackTemplate.comorbidities;
  normalized.specialties = normalizeSpecialtiesMap(source.specialties || source.serviceLines || source.branches, fallbackTemplate.specialties);
  normalized.clinicalForm = mergeClinicalForm(fallbackTemplate.clinicalForm, source.clinicalForm);
  normalized.patientOutputTemplate = mergePatientOutputTemplate(fallbackTemplate.patientOutputTemplate, source.patientOutputTemplate || source.outputTemplate || {});
  normalized.defaultSelectedComorbidities = Array.isArray(source.defaultSelectedComorbidities)
    ? source.defaultSelectedComorbidities
    : fallbackTemplate.defaultSelectedComorbidities;
  normalized.defaultVarianceCode = source.defaultVarianceCode || fallbackTemplate.defaultVarianceCode;
  normalized.defaultVarianceReason = source.defaultVarianceReason || fallbackTemplate.defaultVarianceReason;
  normalized.defaultVoiceDraftReason = source.defaultVoiceDraftReason || fallbackTemplate.defaultVoiceDraftReason;

  return chuanHoaDuLieuTextUnicodeRuntime(normalized);
}

export const DEFAULT_PATIENT_CONTEXT = {
  maBN: 'NB-240402-001',
  tenBN: 'NGUYỄN VĂN MINH',
  ngaySinh: '1968-10-15',
  gioiTinh: 'Nam',
  soCCCD: '079168001234',
  soDienThoai: '0909123456',
  diaChi_phuong: 'Phường Hưng Lợi',
  diaChi_huyen: 'Ninh Kiều',
  diaChi_tinh: 'Cần Thơ',
  tenNguoiThan: 'Nguyễn Thị Lan',
  quanHe: 'Vợ',
  sdtNguoiThan: '0911223344',
  cccdNguoiThan: '079168009999',
  maBHYT: 'DN2791682404021',
  bhytTuNgay: '2026-01-01',
  bhytDenNgay: '2026-12-31',
  noiKCBBanDau: 'Bệnh viện Đa khoa Phương Châu',
  giayChuyen: 'Có',
  lyDoKham: 'Sốt, đau bụng và cần đánh giá để quyết định tiếp tục ngoại trú hay nhập viện.',
  tienSuDiUng: 'Không ghi nhận',
  tienSuBenhCaNhan: 'Tăng huyết áp, từng nhập viện vì nhiễm trùng hô hấp, cần điều phối nhiều điểm chạm HIS.',
  tienSuBenhGiaDinh: 'Gia đình có người từng điều trị nội trú kéo dài.',
  mach: '92',
  nhietDo: '37.8',
  huyetAp: '138/84',
  nhipTho: '20',
  spO2: '97',
  canNang: '74',
  chieuCao: '168',
  icd10: 'R10.4',
  khoaPhong: 'Khám bệnh đa khoa',
  bacSiChiDinh: 'BS Nguyễn Quốc Đạt',
  tuoi: '58',
  thoiGianNhapVien: '',
  loaiTiepNhan: 'NGOAI_TRU',
  hanhTrinhHIS: 'NGOAI_TRU_TIEP_NHAN',
  trangThaiDieuTri: 'DANG_DANH_GIA_NGOAI_TRU',
  khoaDuKienNhap: 'Nội Tổng quát',
  pathwayId: DEFAULT_WORKFLOW_ID,
  pathwayName: 'Quản lý quy trình HIS ngoại trú đến nội trú',
  workflowCode: 'WF-GENERAL-20',
};

export function buildPatientContextForWorkflow(patient = {}, template = layTemplateWorkflow(DEFAULT_WORKFLOW_ID)) {
  const inferredWorkflowId = patient.workflowId || patient.pathwayId || inferWorkflowIdFromPatient(patient);
  const resolvedTemplate = inferredWorkflowId && inferredWorkflowId !== template.workflowId
    ? layTemplateWorkflow(inferredWorkflowId)
    : template;
  const encounterType = patient.loaiTiepNhan || resolvedTemplate.defaultEncounterType || 'NGOAI_TRU';
  return chuanHoaDuLieuTextUnicodeRuntime({
    ...DEFAULT_PATIENT_CONTEXT,
    ...patient,
    loaiTiepNhan: encounterType,
    hanhTrinhHIS: patient.hanhTrinhHIS || (encounterType === 'NOI_TRU' ? 'NOI_TRU_DIEU_TRI' : 'NGOAI_TRU_TIEP_NHAN'),
    pathwayId: patient.pathwayId || resolvedTemplate.workflowId,
    pathwayName: patient.pathwayName || resolvedTemplate.workflowName,
    workflowCode: patient.workflowCode || resolvedTemplate.workflowCode,
    khoaPhong: patient.khoaPhong || (encounterType === 'NOI_TRU' ? (patient.khoaDuKienNhap || 'Nội Tổng quát') : 'Khám bệnh đa khoa'),
  });
}

export function buildWorkflowFormState(template = {}, previousState = {}) {
  const sections = template?.clinicalForm?.sections || [];
  return sections.reduce((acc, section) => {
    (section?.fields || []).forEach((field) => {
      if (previousState[field.id] !== undefined) {
        acc[field.id] = previousState[field.id];
        return;
      }
      acc[field.id] = getInitialWorkflowFieldValue(field);
    });
    return acc;
  }, {});
}

export function getWorkflowFormSectionsByWorkspace(template = {}, workspaceId = '') {
  return (template?.clinicalForm?.sections || []).filter((section) => section.workspace === workspaceId);
}

export const PATHWAY_TEMPLATE = layTemplateWorkflow(DEFAULT_WORKFLOW_ID);

export const BUILDER_JSON_EXAMPLE = {
  stepId: 'ADMISSION_GATE',
  title: 'Cổng kích hoạt bước nội trú / can thiệp',
  type: 'conditional_action',
  pre_requisite_check: {
    question: 'Đã đủ hồ sơ HIS, cận lâm sàng nền và xác nhận khoa tiếp nhận chưa?',
    type: 'boolean_checkbox',
    required: true,
    fail_action: 'block_order',
  },
  variance: {
    allowed: true,
    require_reason: true,
    sync_to_emr_code: 'VAR_WORKFLOW_DELAY',
  },
  references: [
    { id: 'flow_ref_1', text: 'Workflow Governance 2026. Care Transition.', link: 'https://...' },
  ],
};

export const INITIAL_RULE_CHECKS = {
  identityChecked: false,
  servicePackageApproved: false,
  admissionAccepted: false,
  dischargeCounseled: false,
  preOpReviewed: false,
  postOpReviewed: false,
  fetalMonitoringChecked: false,
  cultureChecked: false,
  woundCheckCompleted: false,
  entExamChecked: false,
  weightVerified: false,
  rehabPlanApproved: false,
};

export const INITIAL_CHECKLIST = PATHWAY_TEMPLATE.hardStops.reduce((acc, item) => {
  acc[item.id] = false;
  return acc;
}, {});

