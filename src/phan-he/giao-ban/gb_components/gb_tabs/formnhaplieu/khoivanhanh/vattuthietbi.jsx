/**
 * FILE: vattuthietbi.jsx — Vật tư Thiết bị
 * Báo cáo giao ban: thiết bị hỏng, bảo trì, vật tư tồn kho, cấp phát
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
  'Vật tư thiết bị': {
    fields: [
      { id: 'TB_DANG_HOAT_DONG', label: 'Số thiết bị đang hoạt động bình thường' },
      { id: 'TB_HONG',           label: 'Số thiết bị hỏng báo cáo trong ca' },
      { id: 'TB_DANG_BAO_TRI',   label: 'Số thiết bị đang trong lịch bảo trì' },
      { id: 'TB_DA_SUA_XONG',    label: 'Số thiết bị đã sửa xong bàn giao lại' },
      { id: 'YC_CAP_VAT_TU',     label: 'Số yêu cầu cấp vật tư y tế' },
      { id: 'DA_CAP_PHAT',       label: 'Số yêu cầu đã được cấp phát' },
      { id: 'THIEU_VAT_TU',      label: 'Số mặt hàng vật tư thiếu / cần đặt bổ sung' },
      { id: 'HOA_DON_NHAP',      label: 'Số hóa đơn nhập kho trong ngày' },
    ],
    formulas: [
      {
        label: 'Tổng thiết bị đang quản lý',
        expression: 'TB_DANG_HOAT_DONG + TB_HONG + TB_DANG_BAO_TRI'
      },
      {
        label: 'Tỷ lệ thiết bị hoạt động tốt (%)',
        expression: '(TB_DANG_HOAT_DONG + TB_HONG + TB_DANG_BAO_TRI) > 0 ? TB_DANG_HOAT_DONG / (TB_DANG_HOAT_DONG + TB_HONG + TB_DANG_BAO_TRI) * 100 : 0'
      },
      {
        label: 'Tỷ lệ hoàn thành cấp phát vật tư (%)',
        expression: 'YC_CAP_VAT_TU > 0 ? DA_CAP_PHAT / YC_CAP_VAT_TU * 100 : 100'
      }
    ]
  }
};

const handleHuddleSubmit = async ({ currentValues, ketQuaCongThuc, payload }) => {
  await saveHuddleSubmissionForDate({
    departmentId: 'VAT_TU_THIET_BI',
    departmentName: 'Phòng Vật tư thiết bị',
    pillarKey: HUDDLE_PILLAR_KEY.VAN_HANH_XUAT_SAC,
    title: 'Báo cáo vận hành vật tư thiết bị',
    reportedAt: payload.timestamp,
    summaryItems: createSummaryItems([
      { label: 'Thiết bị đang hoạt động', value: toNumber(currentValues.TB_DANG_HOAT_DONG).toLocaleString('vi-VN') },
      { label: 'Thiết bị hỏng', value: toNumber(currentValues.TB_HONG).toLocaleString('vi-VN'), tone: toNumber(currentValues.TB_HONG) > 0 ? 'danger' : '' },
      { label: 'Thiết bị đang bảo trì', value: toNumber(currentValues.TB_DANG_BAO_TRI).toLocaleString('vi-VN') },
      { label: 'Tỷ lệ cấp phát vật tư', value: toPercentText(ketQuaCongThuc['Tỷ lệ hoàn thành cấp phát vật tư (%)']) },
      { label: 'Mặt hàng thiếu / cần bổ sung', value: toNumber(currentValues.THIEU_VAT_TU).toLocaleString('vi-VN'), tone: toNumber(currentValues.THIEU_VAT_TU) > 0 ? 'danger' : '' },
    ]),
    notes: createHuddleNarrativeNotes(currentValues),
    sourcePayload: payload,
  });
};

export default function VatTuThietBi() {
  return (
    <FormEngine
      khoiTitle="VẬT TƯ THIẾT BỊ"
      danhSachKhoa={['Vật tư thiết bị']}
      initialTemplates={INITIAL_TEMPLATES}
      afterSubmit={handleHuddleSubmit}
      templateVersion={2}
      huddleConfig={{ pillarTitle: 'Trụ cột vận hành xuất sắc', unitLabel: 'Phòng Vật tư thiết bị' }}
    />
  );
}