/**
 * FILE: anninh.jsx — Bộ phận An ninh
 * Báo cáo giao ban: số ca trực, sự cố, tuần tra, kiểm soát vào ra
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

// Cấu hình form mặc định cho An ninh
// initialTemplates: mỗi key là tên 1 đơn vị/ca trực
const INITIAL_TEMPLATES = {
  'An ninh': {
    fields: [
      { id: 'SO_CA_TRUC',      label: 'Số nhân viên trực trong ca' },
      { id: 'LUOT_VAO',        label: 'Lượt khách vào viện' },
      { id: 'LUOT_RA',         label: 'Lượt khách ra viện' },
      { id: 'XE_VAO',          label: 'Lượt xe vào bãi đỗ' },
      { id: 'XE_RA',           label: 'Lượt xe ra bãi đỗ' },
      { id: 'SU_CO_AN_NINH',   label: 'Số sự cố an ninh trong ca' },
      { id: 'CANH_BAO',        label: 'Số lần cảnh báo hệ thống báo động' },
      { id: 'TUYEN_NHAN_VIEN', label: 'Số NV bị nhắc nhở vi phạm nội quy' },
    ],
    formulas: [
      {
        label: 'Tổng lượt ra vào trong ca',
        expression: 'LUOT_VAO + LUOT_RA'
      },
      {
        label: 'Chênh lệch xe (vào - ra)',
        expression: 'XE_VAO - XE_RA'
      }
    ]
  }
};

const handleHuddleSubmit = async ({ currentValues, ketQuaCongThuc, payload }) => {
  await saveHuddleSubmissionForDate({
    departmentId: 'AN_NINH',
    departmentName: 'Bộ phận An ninh',
    pillarKey: HUDDLE_PILLAR_KEY.VAN_HANH_XUAT_SAC,
    title: 'Báo cáo vận hành an ninh',
    reportedAt: payload.timestamp,
    summaryItems: createSummaryItems([
      { label: 'Nhân viên trực trong ca', value: toNumber(currentValues.SO_CA_TRUC).toLocaleString('vi-VN') },
      { label: 'Tổng lượt ra vào', value: toNumber(ketQuaCongThuc['Tổng lượt ra vào trong ca']).toLocaleString('vi-VN') },
      { label: 'Sự cố an ninh', value: toNumber(currentValues.SU_CO_AN_NINH).toLocaleString('vi-VN'), tone: toNumber(currentValues.SU_CO_AN_NINH) > 0 ? 'danger' : '' },
      { label: 'Cảnh báo hệ thống', value: toNumber(currentValues.CANH_BAO).toLocaleString('vi-VN') },
    ]),
    notes: createHuddleNarrativeNotes(currentValues),
    sourcePayload: payload,
  });
};

export default function AnNinh() {
  return (
    <FormEngine
      khoiTitle="AN NINH"
      danhSachKhoa={['An ninh']}
      initialTemplates={INITIAL_TEMPLATES}
      afterSubmit={handleHuddleSubmit}
      templateVersion={2}
      huddleConfig={{ pillarTitle: 'Trụ cột vận hành xuất sắc', unitLabel: 'Bộ phận An ninh' }}
    />
  );
}