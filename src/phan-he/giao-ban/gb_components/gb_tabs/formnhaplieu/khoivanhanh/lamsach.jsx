/**
 * FILE: lamsach.jsx — Làm sạch (Vệ sinh môi trường bệnh viện)
 * Báo cáo giao ban: số khu vực, chất lượng vệ sinh, hóa chất, rác thải y tế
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
  'Làm sạch': {
    fields: [
      { id: 'KHU_VUC_TONG',      label: 'Tổng số khu vực phụ trách' },
      { id: 'DA_VE_SINH',        label: 'Số khu vực đã vệ sinh trong ca' },
      { id: 'NV_LAM_SACH',       label: 'Số nhân viên làm sạch trực ca' },
      { id: 'HOA_CHAT_DUNG',     label: 'Hóa chất sử dụng trong ca (lít)' },
      { id: 'RAC_Y_TE_KG',       label: 'Khối lượng rác thải y tế thu gom (kg)' },
      { id: 'RAC_SINH_HOAT_KG',  label: 'Khối lượng rác sinh hoạt thu gom (kg)' },
      { id: 'KHIEU_NAI_VS',      label: 'Số phản ánh về vệ sinh trong ca' },
      { id: 'KHU_VUC_KIEM_TRA',  label: 'Số khu vực đã kiểm tra định kỳ' },
    ],
    formulas: [
      {
        label: 'Tỷ lệ hoàn thành vệ sinh (%)',
        expression: 'KHU_VUC_TONG > 0 ? DA_VE_SINH / KHU_VUC_TONG * 100 : 0'
      },
      {
        label: 'Tổng rác thu gom trong ca (kg)',
        expression: 'RAC_Y_TE_KG + RAC_SINH_HOAT_KG'
      },
      {
        label: 'Năng suất trung bình (khu vực / nhân viên)',
        expression: 'NV_LAM_SACH > 0 ? DA_VE_SINH / NV_LAM_SACH : 0'
      }
    ]
  }
};

const handleHuddleSubmit = async ({ currentValues, ketQuaCongThuc, payload }) => {
  await saveHuddleSubmissionForDate({
    departmentId: 'LAM_SACH',
    departmentName: 'Bộ phận Làm sạch',
    pillarKey: HUDDLE_PILLAR_KEY.VAN_HANH_XUAT_SAC,
    title: 'Báo cáo vận hành Làm sạch',
    reportedAt: payload.timestamp,
    summaryItems: createSummaryItems([
      { label: 'Khu vực đã vệ sinh', value: toNumber(currentValues.DA_VE_SINH).toLocaleString('vi-VN') },
      { label: 'Tỷ lệ hoàn thành vệ sinh', value: toPercentText(ketQuaCongThuc['Tỷ lệ hoàn thành vệ sinh (%)']) },
      { label: 'Nhân viên làm sạch trực ca', value: toNumber(currentValues.NV_LAM_SACH).toLocaleString('vi-VN') },
      { label: 'Tổng rác thu gom', value: `${toNumber(ketQuaCongThuc['Tổng rác thu gom trong ca (kg)']).toLocaleString('vi-VN')} kg` },
      { label: 'Phản ánh về vệ sinh', value: toNumber(currentValues.KHIEU_NAI_VS).toLocaleString('vi-VN'), tone: toNumber(currentValues.KHIEU_NAI_VS) > 0 ? 'danger' : '' },
    ]),
    notes: createHuddleNarrativeNotes(currentValues),
    sourcePayload: payload,
  });
};

export default function LamSach() {
  return (
    <FormEngine
      khoiTitle="LÀM SẠCH"
      danhSachKhoa={['Làm sạch']}
      initialTemplates={INITIAL_TEMPLATES}
      afterSubmit={handleHuddleSubmit}
      templateVersion={2}
      huddleConfig={{ pillarTitle: 'Trụ cột vận hành xuất sắc', unitLabel: 'Bộ phận Làm sạch' }}
    />
  );
}