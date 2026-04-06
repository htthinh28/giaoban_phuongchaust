import React from 'react';
import FormEngine from '../FormEngine';
import {
  HUDDLE_PILLAR_KEY,
  createHuddleNarrativeNotes,
  createSummaryItems,
  saveHuddleSubmissionForDate,
} from '../../../gb_shared/HuddleStore.jsx';

const toNumber = (value) => Number(value) || 0;
const toPercentText = (value) => `${(Number(value) || 0).toFixed(1)}%`;

const INITIAL_TEMPLATES = {
  'Tài chính kế toán': {
    fields: [
      { id: 'DOANH_THU_THUC_THU', label: 'Doanh thu thực thu trong ngày (triệu đồng)' },
      { id: 'KE_HOACH_DOANH_THU', label: 'Kế hoạch doanh thu ngày (triệu đồng)' },
      { id: 'THU_BAO_HIEM', label: 'Thu bảo hiểm / bảo lãnh (triệu đồng)' },
      { id: 'THU_DICH_VU', label: 'Thu dịch vụ trực tiếp (triệu đồng)' },
      { id: 'CONG_NO_DEN_HAN', label: 'Công nợ đến hạn cần xử lý (triệu đồng)' },
      { id: 'HOAN_TRA', label: 'Số hồ sơ hoàn trả / điều chỉnh' },
      { id: 'CANH_BAO_DOANH_THU', label: 'Số cảnh báo thất thoát / sai lệch' },
      { id: 'DU_BAO_THU_NGAY_MAI', label: 'Dự báo thu ngày mai (triệu đồng)' },
    ],
    formulas: [
      {
        label: 'Tỷ lệ hoàn thành doanh thu (%)',
        expression: 'KE_HOACH_DOANH_THU > 0 ? DOANH_THU_THUC_THU / KE_HOACH_DOANH_THU * 100 : 0'
      },
      {
        label: 'Tỷ trọng thu bảo hiểm (%)',
        expression: 'DOANH_THU_THUC_THU > 0 ? THU_BAO_HIEM / DOANH_THU_THUC_THU * 100 : 0'
      }
    ]
  }
};

const handleHuddleSubmit = async ({ currentValues, ketQuaCongThuc, payload }) => {
  await saveHuddleSubmissionForDate({
    departmentId: 'TAI_CHINH_KE_TOAN',
    departmentName: 'Phòng Tài chính kế toán',
    pillarKey: HUDDLE_PILLAR_KEY.DOANH_THU_TANG_TRUONG,
    title: 'Báo cáo doanh thu và tăng trưởng từ Tài chính kế toán',
    reportedAt: payload.timestamp,
    summaryItems: createSummaryItems([
      { label: 'Doanh thu thực thu', value: `${toNumber(currentValues.DOANH_THU_THUC_THU).toLocaleString('vi-VN')} triệu` },
      { label: 'Tỷ lệ hoàn thành doanh thu', value: toPercentText(ketQuaCongThuc['Tỷ lệ hoàn thành doanh thu (%)']) },
      { label: 'Thu bảo hiểm / bảo lãnh', value: `${toNumber(currentValues.THU_BAO_HIEM).toLocaleString('vi-VN')} triệu` },
      { label: 'Thu dịch vụ trực tiếp', value: `${toNumber(currentValues.THU_DICH_VU).toLocaleString('vi-VN')} triệu` },
      { label: 'Cảnh báo sai lệch doanh thu', value: toNumber(currentValues.CANH_BAO_DOANH_THU).toLocaleString('vi-VN'), tone: toNumber(currentValues.CANH_BAO_DOANH_THU) > 0 ? 'danger' : '' },
    ]),
    notes: createHuddleNarrativeNotes(currentValues),
    sourcePayload: payload,
  });
};

export default function TaiChinhKeToan() {
  return (
    <FormEngine
      khoiTitle="TÀI CHÍNH KẾ TOÁN"
      danhSachKhoa={['Tài chính kế toán']}
      initialTemplates={INITIAL_TEMPLATES}
      afterSubmit={handleHuddleSubmit}
      templateVersion={2}
      huddleConfig={{ pillarTitle: 'Trụ cột doanh thu và tăng trưởng', unitLabel: 'Phòng Tài chính kế toán' }}
    />
  );
}