/**
 * FILE: hanhchinhnhansu.jsx  Hnh chnh Nhn s?
 * Bo co giao ban: nhn s? hi?n di?n, tuy?n d?ng, van thu, h?p d?ng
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
  'Hành chính nhân sự': {
    fields: [
      { id: 'TONG_NV',          label: 'Tổng số nhân viên toàn viện' },
      { id: 'NV_HIEN_DIEN',     label: 'Số nhân viên hiện diện hôm nay' },
      { id: 'NV_NGHI_PHEP',     label: 'Số nhân viên nghỉ phép' },
      { id: 'NV_NGHI_BENH',     label: 'Số nhân viên nghỉ bệnh' },
      { id: 'NV_NGHI_KHAC',     label: 'Số nhân viên nghỉ lý do khác' },
      { id: 'HO_SO_TUYEN',      label: 'Số hồ sơ tuyển dụng tiếp nhận' },
      { id: 'HOP_DONG_MOI',     label: 'Số hợp đồng mới ký trong tuần' },
      { id: 'HOP_DONG_HET_HAN', label: 'Số hợp đồng sắp hết hạn (30 ngày)' },
      { id: 'VAN_BAN_DEN',      label: 'Số văn bản đến trong ngày' },
      { id: 'VAN_BAN_DI',       label: 'Số văn bản đi trong ngày' },
      { id: 'DAO_TAO_HOI_NHAP', label: 'Số buổi đào tạo hội nhập / nhắc việc' },
      { id: 'TUYEN_DUNG_DANG_MO', label: 'Số vị trí tuyển dụng đang mở' },
    ],
    formulas: [
      {
        label: 'Tổng số nhân viên vắng mặt',
        expression: 'NV_NGHI_PHEP + NV_NGHI_BENH + NV_NGHI_KHAC'
      },
      {
        label: 'Tỷ lệ hiện diện toàn viện (%)',
        expression: 'TONG_NV > 0 ? NV_HIEN_DIEN / TONG_NV * 100 : 0'
      },
      {
        label: 'Tổng lưu chuyển văn bản trong ngày',
        expression: 'VAN_BAN_DEN + VAN_BAN_DI'
      }
    ]
  }
};

const handleHuddleSubmit = async ({ currentValues, ketQuaCongThuc, payload }) => {
  await saveHuddleSubmissionForDate({
    departmentId: 'HANH_CHINH_NHAN_SU',
    departmentName: 'Phòng Hành chính nhân sự',
    pillarKey: HUDDLE_PILLAR_KEY.NHAN_SU_XUAT_SAC,
    title: 'Báo cáo trụ cột nhân sự xuất sắc',
    reportedAt: payload.timestamp,
    summaryItems: createSummaryItems([
      { label: 'Tỷ lệ hiện diện toàn viện', value: toPercentText(ketQuaCongThuc['Tỷ lệ hiện diện toàn viện (%)']) },
      { label: 'Nhân viên hiện diện', value: toNumber(currentValues.NV_HIEN_DIEN).toLocaleString('vi-VN') },
      { label: 'Nhân sự vắng mặt', value: toNumber(ketQuaCongThuc['Tổng số nhân viên vắng mặt']).toLocaleString('vi-VN') },
      { label: 'Hồ sơ tuyển dụng nhận mới', value: toNumber(currentValues.HO_SO_TUYEN).toLocaleString('vi-VN') },
      { label: 'Vị trí tuyển dụng đang mở', value: toNumber(currentValues.TUYEN_DUNG_DANG_MO).toLocaleString('vi-VN') },
      { label: 'Buổi đào tạo hội nhập', value: toNumber(currentValues.DAO_TAO_HOI_NHAP).toLocaleString('vi-VN') },
    ]),
    notes: createHuddleNarrativeNotes(currentValues),
    sourcePayload: payload,
  });
};

export default function HanhChinhNhanSu() {
  return (
    <FormEngine
      khoiTitle="HÀNH CHÍNH NHÂN SỰ"
      danhSachKhoa={['Hành chính nhân sự']}
      initialTemplates={INITIAL_TEMPLATES}
      afterSubmit={handleHuddleSubmit}
      templateVersion={2}
      huddleConfig={{ pillarTitle: 'Trụ cột nhân sự xuất sắc', unitLabel: 'Phòng Hành chính nhân sự' }}
    />
  );
}