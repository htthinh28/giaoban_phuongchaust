/**
 * FILE: buongphong.jsx — Bộ phận Buồng phòng (Housekeeping)
 * Báo cáo giao ban: công suất giường, tình trạng phòng, vệ sinh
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
  'Buồng phòng': {
    fields: [
      { id: 'TONG_GIUONG',      label: 'Tổng số giường toàn viện' },
      { id: 'GIUONG_CO_BN',     label: 'Số giường đang có bệnh nhân' },
      { id: 'GIUONG_TRONG',     label: 'Số giường còn trống' },
      { id: 'PHONG_DANG_CLEAN', label: 'Số phòng đang làm vệ sinh' },
      { id: 'PHONG_XUAT_VIEN',  label: 'Số phòng chờ tiếp nhận (sau xuất viện)' },
      { id: 'YC_SUA_CHUA',      label: 'Số phòng có yêu cầu sửa chữa' },
      { id: 'DO_VANH',          label: 'Số vật dụng hỏng báo cáo trong ca' },
    ],
    formulas: [
      {
        label: 'Công suất sử dụng giường (%)',
        expression: 'GIUONG_CO_BN / TONG_GIUONG * 100'
      },
      {
        label: 'Số giường khả dụng (trống - đang clean)',
        expression: 'GIUONG_TRONG - PHONG_DANG_CLEAN'
      }
    ]
  }
};

const handleHuddleSubmit = async ({ currentValues, ketQuaCongThuc, payload }) => {
  await saveHuddleSubmissionForDate({
    departmentId: 'BUONG_PHONG',
    departmentName: 'Bộ phận Buồng phòng',
    pillarKey: HUDDLE_PILLAR_KEY.VAN_HANH_XUAT_SAC,
    title: 'Báo cáo vận hành Buồng phòng',
    reportedAt: payload.timestamp,
    summaryItems: createSummaryItems([
      { label: 'Giường có bệnh nhân', value: toNumber(currentValues.GIUONG_CO_BN).toLocaleString('vi-VN') },
      { label: 'Giường còn trống', value: toNumber(currentValues.GIUONG_TRONG).toLocaleString('vi-VN') },
      { label: 'Công suất sử dụng giường', value: toPercentText(ketQuaCongThuc['Công suất sử dụng giường (%)']) },
      { label: 'Phòng đang làm vệ sinh', value: toNumber(currentValues.PHONG_DANG_CLEAN).toLocaleString('vi-VN') },
      { label: 'Yêu cầu sửa chữa', value: toNumber(currentValues.YC_SUA_CHUA).toLocaleString('vi-VN'), tone: toNumber(currentValues.YC_SUA_CHUA) > 0 ? 'danger' : '' },
    ]),
    notes: createHuddleNarrativeNotes(currentValues),
    sourcePayload: payload,
  });
};

export default function BuongPhong() {
  return (
    <FormEngine
      khoiTitle="BUỒNG PHÒNG"
      danhSachKhoa={['Buồng phòng']}
      initialTemplates={INITIAL_TEMPLATES}
      afterSubmit={handleHuddleSubmit}
      templateVersion={2}
      huddleConfig={{ pillarTitle: 'Trụ cột vận hành xuất sắc', unitLabel: 'Bộ phận Buồng phòng' }}
    />
  );
}