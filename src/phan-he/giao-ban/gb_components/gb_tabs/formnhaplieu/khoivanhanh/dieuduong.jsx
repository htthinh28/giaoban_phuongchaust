/**
 * FILE: dieuduong.jsx — Điều dưỡng (Khối vận hành)
 * Lưu ý: đây là báo cáo điều dưỡng trong khối VẬN HÀNH (nhân sự, trực ca)
 * Khác với phân hệ "Quản lý điều dưỡng" toàn viện ở menu chính
 * Báo cáo: nhân sự trực, giờ làm thêm, vi phạm quy trình, học tập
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
  'Điều dưỡng': {
    fields: [
      { id: 'DD_TRUC_CA',       label: 'Số điều dưỡng trực trong ca' },
      { id: 'DD_VANG',          label: 'Số điều dưỡng vắng (nghỉ phép/bệnh)' },
      { id: 'DD_LAM_THEM',      label: 'Số điều dưỡng làm thêm giờ' },
      { id: 'YC_HOI_CHAN',      label: 'Số yêu cầu hội chẩn phát sinh' },
      { id: 'THUC_HIEN_YC',     label: 'Số y lệnh đã thực hiện trong ca' },
      { id: 'SAI_SOT_QT',       label: 'Số sai sót quy trình được ghi nhận' },
      { id: 'DAO_TAO_TRONG_CA', label: 'Số buổi đào tạo / họp nhóm trong ca' },
      { id: 'ROUNDING_NGUOI_BENH', label: 'Số lượt rounding người bệnh trong ngày' },
      { id: 'PHAN_HOI_TICH_CUC', label: 'Số phản hồi tích cực từ người bệnh / thân nhân' },
      { id: 'PHAN_HOI_CAN_XU_LY', label: 'Số phản hồi cần xử lý ngay' },
    ],
    formulas: [
      {
        label: 'Tỷ lệ nhân sự có mặt (%)',
        expression: 'DD_TRUC_CA / (DD_TRUC_CA + DD_VANG) * 100'
      },
      {
        label: 'Tỷ lệ hoàn thành y lệnh (%)',
        expression: 'YC_HOI_CHAN > 0 ? THUC_HIEN_YC / YC_HOI_CHAN * 100 : 100'
      }
    ]
  }
};

const handleHuddleSubmit = async ({ currentValues, ketQuaCongThuc, payload }) => {
  await saveHuddleSubmissionForDate({
    departmentId: 'DIEU_DUONG',
    departmentName: 'Phòng Điều dưỡng',
    pillarKey: HUDDLE_PILLAR_KEY.TRAI_NGHIEM_KHACH_HANG,
    title: 'Báo cáo trụ cột Trải nghiệm khách hàng xuất sắc',
    reportedAt: payload.timestamp,
    summaryItems: createSummaryItems([
      { label: 'Rounding người bệnh', value: toNumber(currentValues.ROUNDING_NGUOI_BENH).toLocaleString('vi-VN') },
      { label: 'Phản hồi tích cực', value: toNumber(currentValues.PHAN_HOI_TICH_CUC).toLocaleString('vi-VN') },
      { label: 'Phản hồi cần xử lý', value: toNumber(currentValues.PHAN_HOI_CAN_XU_LY).toLocaleString('vi-VN'), tone: toNumber(currentValues.PHAN_HOI_CAN_XU_LY) > 0 ? 'danger' : '' },
      { label: 'Tỷ lệ hoàn thành y lệnh', value: toPercentText(ketQuaCongThuc['Tỷ lệ hoàn thành y lệnh (%)']) },
      { label: 'Buổi đào tạo trong ca', value: toNumber(currentValues.DAO_TAO_TRONG_CA).toLocaleString('vi-VN') },
    ]),
    notes: createHuddleNarrativeNotes(currentValues),
    sourcePayload: payload,
  });
};

export default function DieuDuong() {
  return (
    <FormEngine
      khoiTitle="ĐIỀU DƯỠNG"
      danhSachKhoa={['Điều dưỡng']}
      initialTemplates={INITIAL_TEMPLATES}
      afterSubmit={handleHuddleSubmit}
      templateVersion={2}
      huddleConfig={{ pillarTitle: 'Trụ cột Trải nghiệm khách hàng xuất sắc', unitLabel: 'Phòng Điều dưỡng' }}
    />
  );
}