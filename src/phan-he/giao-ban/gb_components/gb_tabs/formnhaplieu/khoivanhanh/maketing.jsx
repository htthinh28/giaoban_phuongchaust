/**
 * FILE: maketing.jsx — Phòng Marketing
 * Tên file dùng chữ 'm' thường (maketing.jsx) để khớp filesystem Linux/Mac.
 * kvh_index.jsx import './Maketing' (chữ M hoa) — cần đổi lại thành './maketing'
 * để tránh lỗi case-sensitive (đây là lỗi #7 trong danh sách cần sửa bước sau).
 *
 * Báo cáo giao ban: KPI marketing, mạng xã hội, sự kiện, truyền thông
 */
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
  'Marketing': {
    fields: [
      { id: 'LUOT_TIEP_CAN',    label: 'Lượt tiếp cận mạng xã hội (reach)' },
      { id: 'LUOT_TUONG_TAC',   label: 'Lượt tương tác (like/share/comment)' },
      { id: 'LUOT_WEB',         label: 'Lượt truy cập website trong ngày' },
      { id: 'LEAD_MOI',         label: 'Số khách hàng tiềm năng mới (leads)' },
      { id: 'LEAD_CHUYEN_DOI',  label: 'Số lead chuyển đổi thành BN đến khám' },
      { id: 'BAI_DANG',         label: 'Số bài đăng đã xuất bản trong ngày' },
      { id: 'REVIEW_TOT',       label: 'Số review tích cực nhận được' },
      { id: 'REVIEW_XAU',       label: 'Số review tiêu cực cần xử lý' },
      { id: 'CHI_PHI_QC',       label: 'Chi phí quảng cáo trong ngày (nghìn đồng)' },
    ],
    formulas: [
      {
        label: 'Tỷ lệ chuyển đổi lead thành BN (%)',
        expression: 'LEAD_MOI > 0 ? LEAD_CHUYEN_DOI / LEAD_MOI * 100 : 0'
      },
      {
        label: 'Tỷ lệ tương tác / tiếp cận (%)',
        expression: 'LUOT_TIEP_CAN > 0 ? LUOT_TUONG_TAC / LUOT_TIEP_CAN * 100 : 0'
      },
      {
        label: 'Chi phí trên mỗi lead (nghìn đồng)',
        expression: 'LEAD_MOI > 0 ? CHI_PHI_QC / LEAD_MOI : 0'
      }
    ]
  }
};

const handleHuddleSubmit = async ({ currentValues, ketQuaCongThuc, payload }) => {
  await saveHuddleSubmissionForDate({
    departmentId: 'MARKETING',
    departmentName: 'Phòng Marketing',
    pillarKey: HUDDLE_PILLAR_KEY.DOANH_THU_TANG_TRUONG,
    title: 'Báo cáo doanh thu và tăng trưởng từ Marketing',
    reportedAt: payload.timestamp,
    summaryItems: createSummaryItems([
      { label: 'Leads mới', value: toNumber(currentValues.LEAD_MOI).toLocaleString('vi-VN') },
      { label: 'Lead chuyển đổi', value: toNumber(currentValues.LEAD_CHUYEN_DOI).toLocaleString('vi-VN') },
      { label: 'Tỷ lệ chuyển đổi', value: toPercentText(ketQuaCongThuc['Tỷ lệ chuyển đổi lead thành BN (%)']) },
      { label: 'Lượt tiếp cận', value: toNumber(currentValues.LUOT_TIEP_CAN).toLocaleString('vi-VN') },
      { label: 'Review tiêu cực', value: toNumber(currentValues.REVIEW_XAU).toLocaleString('vi-VN'), tone: toNumber(currentValues.REVIEW_XAU) > 0 ? 'danger' : '' },
    ]),
    notes: createHuddleNarrativeNotes(currentValues),
    sourcePayload: payload,
  });
};

export default function PhongMarketing() {
  return (
    <FormEngine
      khoiTitle="MARKETING"
      danhSachKhoa={['Marketing']}
      initialTemplates={INITIAL_TEMPLATES}
      afterSubmit={handleHuddleSubmit}
      templateVersion={2}
      huddleConfig={{ pillarTitle: 'Trụ cột doanh thu và tăng trưởng', unitLabel: 'Phòng Marketing' }}
    />
  );
}