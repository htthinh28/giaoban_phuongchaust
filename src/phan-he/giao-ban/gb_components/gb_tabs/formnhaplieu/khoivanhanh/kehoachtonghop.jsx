/**
 * FILE: kehoachtonghop.jsx — Kế hoạch Tổng hợp
 * Báo cáo giao ban: số liệu Huddle tập đoàn và tổng hợp công tác chuyên môn.
 */
import React from 'react';
import FormEngine from '../FormEngine';
import { DASHBOARD_METRIC_KEY, saveDashboardMetricsForDate } from '../../../gb_shared/DashboardMetricStore.jsx';
import {
  HUDDLE_PILLAR_KEY,
  createNotes,
  createSummaryItems,
  saveHuddleSubmissionForDate,
} from '../../../gb_shared/HuddleStore.jsx';

const toNumber = (value) => Number(value) || 0;
const toStatusText = (value) => String(value || '').trim() ? 'Đã cập nhật' : 'Chưa cập nhật';

const INITIAL_TEMPLATES = {
  'Kế hoạch tổng hợp': {
    fields: [
      { id: 'SECTION_HUDDLE', type: 'section', label: 'I. Số liệu Huddle tập đoàn' },
      { id: 'HUD_NGOAI_TRU_TONG', label: 'HUDDLE: Tổng ngoại trú' },
      { id: 'HUD_NGOAI_TRU_PK', label: 'HUDDLE: Phòng khám' },
      { id: 'HUD_NGOAI_TRU_IVF', label: 'HUDDLE: IVF' },
      { id: 'HUD_NGOAI_TRU_CAP_CUU', label: 'HUDDLE: Cấp cứu' },
      { id: 'HUD_NHAP_VIEN_TONG', label: 'HUDDLE: Tổng nhập viện' },
      { id: 'HUD_NHAP_VIEN_SAN', label: 'HUDDLE: Nhập viện Sản' },
      { id: 'HUD_NHAP_VIEN_PHU', label: 'HUDDLE: Nhập viện Phụ' },
      { id: 'HUD_NHAP_VIEN_NHI', label: 'HUDDLE: Nhập viện Nhi' },
      { id: 'HUD_NHAP_VIEN_DA_KHOA', label: 'HUDDLE: Nhập viện Đa khoa' },
      { id: 'HUD_SANH_MO', label: 'HUDDLE: Sanh mổ' },
      { id: 'HUD_SANH_THUONG', label: 'HUDDLE: Sanh thường' },
      { id: 'HUD_PHAU_THUAT', label: 'HUDDLE: Phẫu thuật' },
      { id: 'HUD_THU_THUAT', label: 'HUDDLE: Thủ thuật' },
      { id: 'HUD_NOI_SOI_TIEU_HOA', label: 'HUDDLE: Nội soi tiêu hóa' },
      { id: 'HUD_NOI_TRU_TONG', label: 'HUDDLE: Tổng bệnh nội trú hiện có' },
      { id: 'HUD_NT_SAN_PHU', label: 'HUDDLE: NT Sản phụ' },
      { id: 'HUD_NT_SAN_BE', label: 'HUDDLE: Sản bé' },
      { id: 'HUD_NT_NHI', label: 'HUDDLE: Nội trú Nhi' },
      { id: 'HUD_NT_DA_KHOA', label: 'HUDDLE: Nội trú Đa khoa' },
      { id: 'HUD_CC_SAN', label: 'HUDDLE: CC Sản' },
      { id: 'HUD_PHONG_SANH', label: 'HUDDLE: Phòng sanh' },
      { id: 'HUD_CMHS', label: 'HUDDLE: CMHS' },
      { id: 'HUD_CC_DA_KHOA', label: 'HUDDLE: CC Đa khoa' },
      { id: 'SECTION_CHUYEN_MON', type: 'section', label: 'II. Nhập liệu báo cáo công tác chuyên môn' },
      {
        id: 'CHUYEN_MON_NOI_BAT',
        label: 'Điểm nổi bật công tác chuyên môn trong ngày',
        inputType: 'text',
        multiline: true,
        placeholder: 'Ghi nhận các hoạt động chuyên môn nổi bật, hội chẩn, ca kỹ thuật cao, kết quả cần báo cáo...'
      },
      {
        id: 'CHUYEN_MON_CAN_HO_TRO',
        label: 'Vấn đề chuyên môn cần phối hợp / hỗ trợ',
        inputType: 'text',
        multiline: true,
        placeholder: 'Nêu rõ các vấn đề cần BGĐ, các khoa/phòng hoặc khối hỗ trợ xử lý...'
      },
      {
        id: 'CHUYEN_MON_DINH_HUONG',
        label: 'Định hướng xử lý, hội chẩn, đào tạo hoặc nhắc việc chuyên môn',
        inputType: 'text',
        multiline: true,
        placeholder: 'Tóm tắt chỉ đạo chuyên môn, kế hoạch đào tạo, nhắc việc chuyên môn trong ngày...'
      },
      { id: 'SECTION_TRUNG_TAM_XUAT_SAC', type: 'section', label: 'III. Nhập liệu báo cáo trung tâm xuất sắc' },
      {
        id: 'TRUNG_TAM_XUAT_SAC_NOI_BAT',
        label: 'Điểm nổi bật của các trung tâm xuất sắc',
        inputType: 'text',
        multiline: true,
        placeholder: 'Ghi nhận các kết quả nổi bật từ trung tâm IVF, Sản, Nhi hoặc các mũi nhọn dịch vụ...'
      },
      {
        id: 'TRUNG_TAM_XUAT_SAC_RUI_RO',
        label: 'Khó khăn / rủi ro cần tháo gỡ',
        inputType: 'text',
        multiline: true,
        placeholder: 'Các rào cản về nhân lực, trang thiết bị, phối hợp liên khoa hoặc trải nghiệm khách hàng...'
      },
      {
        id: 'TRUNG_TAM_XUAT_SAC_DE_XUAT',
        label: 'Đề xuất điều phối / nguồn lực / hỗ trợ từ BGĐ',
        inputType: 'text',
        multiline: true,
        placeholder: 'Đề xuất hành động cụ thể để duy trì và phát triển trung tâm xuất sắc...'
      },
    ],
    formulas: []
  }
};

const handleHuddleSubmit = async ({ currentValues, payload }) => {
  await saveDashboardMetricsForDate({
    [DASHBOARD_METRIC_KEY.TONG_LUOT_KHAM_NGOAI_TRU]: toNumber(currentValues.HUD_NGOAI_TRU_TONG),
    [DASHBOARD_METRIC_KEY.TONG_LUOT_NHAP_VIEN]: toNumber(currentValues.HUD_NHAP_VIEN_TONG),
    [DASHBOARD_METRIC_KEY.TONG_BENH_NHAN_NOI_TRU]: toNumber(currentValues.HUD_NOI_TRU_TONG),
    [DASHBOARD_METRIC_KEY.TONG_CA_PHAU_THUAT]: toNumber(currentValues.HUD_PHAU_THUAT),
    [DASHBOARD_METRIC_KEY.TONG_LUOT_PHAU_THUAT]: toNumber(currentValues.HUD_PHAU_THUAT),
    [DASHBOARD_METRIC_KEY.TONG_CA_NOI_SOI_TIEU_HOA]: toNumber(currentValues.HUD_NOI_SOI_TIEU_HOA),
  });

  await saveHuddleSubmissionForDate({
    departmentId: 'KE_HOACH_TONG_HOP',
    departmentName: 'Phòng Kế hoạch tổng hợp',
    pillarKey: HUDDLE_PILLAR_KEY.CHUYEN_MON_DAO_TAO,
    title: 'Báo cáo công tác chuyên môn và trung tâm xuất sắc',
    reportedAt: payload.timestamp,
    summaryItems: createSummaryItems([
      { label: 'Tổng ngoại trú', value: toNumber(currentValues.HUD_NGOAI_TRU_TONG).toLocaleString('vi-VN') },
      { label: 'Tổng nhập viện', value: toNumber(currentValues.HUD_NHAP_VIEN_TONG).toLocaleString('vi-VN') },
      { label: 'Tổng bệnh nội trú hiện có', value: toNumber(currentValues.HUD_NOI_TRU_TONG).toLocaleString('vi-VN') },
      { label: 'Ca phẫu thuật', value: toNumber(currentValues.HUD_PHAU_THUAT).toLocaleString('vi-VN') },
      { label: 'Báo cáo chuyên môn', value: toStatusText(currentValues.CHUYEN_MON_NOI_BAT) },
      { label: 'Báo cáo trung tâm xuất sắc', value: toStatusText(currentValues.TRUNG_TAM_XUAT_SAC_NOI_BAT) },
    ]),
    notes: createNotes([
      currentValues.CHUYEN_MON_NOI_BAT ? `Công tác chuyên môn: ${currentValues.CHUYEN_MON_NOI_BAT}` : '',
      currentValues.CHUYEN_MON_CAN_HO_TRO ? `Nội dung cần hỗ trợ: ${currentValues.CHUYEN_MON_CAN_HO_TRO}` : '',
      currentValues.CHUYEN_MON_DINH_HUONG ? `Định hướng chuyên môn: ${currentValues.CHUYEN_MON_DINH_HUONG}` : '',
      currentValues.TRUNG_TAM_XUAT_SAC_NOI_BAT ? `Trung tâm xuất sắc: ${currentValues.TRUNG_TAM_XUAT_SAC_NOI_BAT}` : '',
      currentValues.TRUNG_TAM_XUAT_SAC_RUI_RO ? `Khó khăn cần tháo gỡ: ${currentValues.TRUNG_TAM_XUAT_SAC_RUI_RO}` : '',
      currentValues.TRUNG_TAM_XUAT_SAC_DE_XUAT ? `Đề xuất BGĐ: ${currentValues.TRUNG_TAM_XUAT_SAC_DE_XUAT}` : '',
    ]),
    boardData: {
      ngoaiTru: {
        total: currentValues.HUD_NGOAI_TRU_TONG,
        phongKham: currentValues.HUD_NGOAI_TRU_PK,
        ivf: currentValues.HUD_NGOAI_TRU_IVF,
        capCuu: currentValues.HUD_NGOAI_TRU_CAP_CUU,
      },
      nhapVien: {
        total: currentValues.HUD_NHAP_VIEN_TONG,
        san: currentValues.HUD_NHAP_VIEN_SAN,
        phu: currentValues.HUD_NHAP_VIEN_PHU,
        nhi: currentValues.HUD_NHAP_VIEN_NHI,
        daKhoa: currentValues.HUD_NHAP_VIEN_DA_KHOA,
      },
      hoatDong: {
        sanhMo: currentValues.HUD_SANH_MO,
        sanhThuong: currentValues.HUD_SANH_THUONG,
        phauThuat: currentValues.HUD_PHAU_THUAT,
        thuThuat: currentValues.HUD_THU_THUAT,
      },
      noiSoiTieuHoa: {
        total: currentValues.HUD_NOI_SOI_TIEU_HOA,
      },
      benhNoiTru: {
        total: currentValues.HUD_NOI_TRU_TONG,
        ntSanPhu: currentValues.HUD_NT_SAN_PHU,
        sanBe: currentValues.HUD_NT_SAN_BE,
        nhi: currentValues.HUD_NT_NHI,
        daKhoa: currentValues.HUD_NT_DA_KHOA,
        ccSan: currentValues.HUD_CC_SAN,
        phongSanh: currentValues.HUD_PHONG_SANH,
        cmhs: currentValues.HUD_CMHS,
        ccDaKhoa: currentValues.HUD_CC_DA_KHOA,
      },
    },
    sourcePayload: payload,
  });
};

export default function KeHoachTongHop() {
  return (
    <FormEngine
      khoiTitle="KẾ HOẠCH TỔNG HỢP"
      danhSachKhoa={['Kế hoạch tổng hợp']}
      initialTemplates={INITIAL_TEMPLATES}
      afterSubmit={handleHuddleSubmit}
      templateVersion={2}
    />
  );
}