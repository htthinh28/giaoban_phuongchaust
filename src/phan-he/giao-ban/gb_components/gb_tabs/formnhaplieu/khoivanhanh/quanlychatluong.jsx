/**
 * FILE: quanlychatluong.jsx — Quản lý Chất lượng (trong Khối Vận hành)
 * Bo co giao ban: s? c? y khoa, tun th? quy trnh, ki?m tra d?nh k?, JCI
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
  'Quản lý chất lượng': {
    fields: [
      { id: 'SU_CO_DO1',        label: 'Sự cố độ 1 (nghiêm trọng - tử vong/tàn tật)' },
      { id: 'SU_CO_DO2',        label: 'Sự cố độ 2 (tổn thương nặng)' },
      { id: 'SU_CO_DO3',        label: 'Sự cố độ 3 (tổn thương nhẹ, có thể phục hồi)' },
      { id: 'SU_CO_DO4',        label: 'Sự cố độ 4 (không tổn thương, suýt xảy ra)' },
      { id: 'KIEM_TRA_QT',      label: 'Số đợt kiểm tra quy trình trong ca' },
      { id: 'TUAN_THU_DUNG',    label: 'Số quy trình kiểm tra đạt yêu cầu' },
      { id: 'KHONG_TUAN_THU',   label: 'Số quy trình kiểm tra chưa đạt' },
      { id: 'CANH_BAO_NHIEM',   label: 'Số cảnh báo nhiễm khuẩn bệnh viện' },
      { id: 'RUA_TAY_DUNG',     label: 'Tỷ lệ tuân thủ vệ sinh tay đo được (%)' },
    ],
    formulas: [
      {
        label: 'Tổng sự cố ghi nhận trong ca',
        expression: 'SU_CO_DO1 + SU_CO_DO2 + SU_CO_DO3 + SU_CO_DO4'
      },
      {
        label: 'Tỷ lệ tuân thủ quy trình (%)',
        expression: 'KIEM_TRA_QT > 0 ? TUAN_THU_DUNG / KIEM_TRA_QT * 100 : 100'
      },
      {
        label: 'Chỉ số sự cố nghiêm trọng (độ 1+2)',
        expression: 'SU_CO_DO1 + SU_CO_DO2'
      }
    ]
  }
};

const handleHuddleSubmit = async ({ currentValues, ketQuaCongThuc, payload }) => {
  await saveHuddleSubmissionForDate({
    departmentId: 'QUAN_LY_CHAT_LUONG',
    departmentName: 'Phòng Quản lý chất lượng',
    pillarKey: HUDDLE_PILLAR_KEY.AN_TOAN_CHAT_LUONG,
    title: 'Báo cáo trụ cột An toàn và Chất lượng',
    reportedAt: payload.timestamp,
    summaryItems: createSummaryItems([
      { label: 'Tổng sự cố trong ca', value: toNumber(ketQuaCongThuc['Tổng sự cố ghi nhận trong ca']).toLocaleString('vi-VN'), tone: toNumber(ketQuaCongThuc['Tổng sự cố ghi nhận trong ca']) > 0 ? 'danger' : '' },
      { label: 'Sự cố nghiêm trọng (độ 1+2)', value: toNumber(ketQuaCongThuc['Chỉ số sự cố nghiêm trọng (độ 1+2)']).toLocaleString('vi-VN'), tone: toNumber(ketQuaCongThuc['Chỉ số sự cố nghiêm trọng (độ 1+2)']) > 0 ? 'danger' : '' },
      { label: 'Tỷ lệ tuân thủ quy trình', value: toPercentText(ketQuaCongThuc['Tỷ lệ tuân thủ quy trình (%)']) },
      { label: 'Cảnh báo nhiễm khuẩn', value: toNumber(currentValues.CANH_BAO_NHIEM).toLocaleString('vi-VN') },
      { label: 'Tỷ lệ vệ sinh tay', value: `${toNumber(currentValues.RUA_TAY_DUNG).toLocaleString('vi-VN')}%` },
    ]),
    notes: createHuddleNarrativeNotes(currentValues),
    sourcePayload: payload,
  });
};

export default function QuanLyChatLuong() {
  return (
    <FormEngine
      khoiTitle="QUẢN LÝ CHẤT LƯỢNG"
      danhSachKhoa={['Quản lý chất lượng']}
      initialTemplates={INITIAL_TEMPLATES}
      afterSubmit={handleHuddleSubmit}
      templateVersion={2}
      huddleConfig={{ pillarTitle: 'Trụ cột An toàn và Chất lượng', unitLabel: 'Phòng Quản lý chất lượng' }}
    />
  );
}