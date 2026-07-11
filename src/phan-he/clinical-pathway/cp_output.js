import { Platform } from 'react-native';
import { COLORS } from './cp_template';

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeVietnameseText(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export function evaluateCpwLab(metric) {
  if (metric.min !== undefined && metric.value < metric.min) {
    return { status: 'danger', note: `Dưới ngưỡng mục tiêu ${metric.goalText}` };
  }
  if (metric.max !== undefined && metric.value > metric.max) {
    return { status: 'warning', note: `Chưa đạt mục tiêu ${metric.goalText}` };
  }
  return { status: 'good', note: `Đạt mục tiêu ${metric.goalText}` };
}

export function inferCpwVarianceTag(text) {
  const normalized = normalizeVietnameseText(text);
  if (!normalized.trim()) return { tag: 'Chưa phân loại', tone: 'neutral', reason: 'Cần dữ liệu từ bác sĩ để NLP gán nhãn.' };
  if (normalized.includes('tu choi') || normalized.includes('khong dong y')) {
    return { tag: 'Sai lệch do người bệnh', tone: 'warning', reason: 'Người bệnh từ chối / không chấp nhận chỉ định.' };
  }
  if (normalized.includes('thieu thuoc') || normalized.includes('het thuoc') || normalized.includes('khong co vat tu')) {
    return { tag: 'Sai lệch do hệ thống', tone: 'danger', reason: 'Liên quan thuốc / vật tư / năng lực hệ thống.' };
  }
  if (normalized.includes('nang hon') || normalized.includes('dien tien') || normalized.includes('suy than') || normalized.includes('nhiem trung')) {
    return { tag: 'Sai lệch do bệnh lý', tone: 'danger', reason: 'Bệnh cảnh thay đổi, cần vượt pathway chuẩn.' };
  }
  return { tag: 'Sai lệch do dung nạp / đặc điểm cơ địa', tone: 'info', reason: 'Cơ địa, ADR hoặc không dung nạp thuốc.' };
}

function resolveEncounterKey(patient = {}) {
  const normalized = normalizeVietnameseText(patient.loaiTiepNhan || patient.encounterType || 'NGOAI_TRU');
  return normalized.includes('noi') ? 'NOI_TRU' : 'NGOAI_TRU';
}

function getClinicalFieldMap(template = {}) {
  return (template?.clinicalForm?.sections || []).reduce((acc, section) => {
    (section?.fields || []).forEach((field) => {
      acc[field.id] = field;
    });
    return acc;
  }, {});
}

function resolveOptionLabel(field = {}, value = '') {
  return field?.options?.find((item) => item.value === value)?.label || value;
}

function resolveMultiOptionLabels(field = {}, values = []) {
  if (!Array.isArray(values)) return [];
  return values.map((item) => resolveOptionLabel(field, item)).filter(Boolean);
}

export function cpBuildPatientSummary({ template = {}, patient = {}, labs = [], selectedComorbidities = [], completedOrders = [], varianceCode = '', clinicalFormState = {} } = {}) {
  const outputTemplate = template?.patientOutputTemplate || {};
  const encounterKey = resolveEncounterKey(patient);
  const fieldMap = getClinicalFieldMap(template);
  const comorbidityLabels = (template?.comorbidities || [])
    .filter((item) => selectedComorbidities.includes(item.id))
    .map((item) => item.label);
  const unmetLabs = labs.filter((item) => evaluateCpwLab(item).status !== 'good').map((item) => item.label);
  let recommendedOrders = completedOrders.length > 0 ? completedOrders : (outputTemplate.defaultOrders || ['Đồng bộ order set theo workflow', 'Kích hoạt checklist điều phối theo ca']);
  let carePlan = outputTemplate.carePlanByEncounter?.[encounterKey] || outputTemplate.carePlan || 'Thực hiện đúng các điểm chạm của workflow, phối hợp đủ giữa HIS, lâm sàng và đơn vị điều phối.';
  const carePlanNote = comorbidityLabels.length > 0
    ? `${carePlan} Lưu ý đồng mắc / tình huống đi kèm: ${comorbidityLabels.join(', ')}.`
    : carePlan;

  if (template?.workflowId === 'CPW-HTN-OUTPATIENT-1.0') {
    const icd10Mapping = resolveOptionLabel(fieldMap.icd10Mapping, clinicalFormState.icd10Mapping);
    const targetProfile = resolveOptionLabel(fieldMap.targetProfile, clinicalFormState.targetProfile);
    const htaGrade = resolveOptionLabel(fieldMap.htaGrade, clinicalFormState.htaGrade);
    const cvRisk = resolveOptionLabel(fieldMap.cvRisk, clinicalFormState.cvRisk);
    const medicationStep = resolveOptionLabel(fieldMap.medicationStep, clinicalFormState.medicationStep);
    const medicationClasses = resolveMultiOptionLabels(fieldMap.medicationClasses, clinicalFormState.medicationClasses);
    const lifestyleInterventions = resolveMultiOptionLabels(fieldMap.lifestyleInterventions, clinicalFormState.lifestyleInterventions);
    const nextActions = resolveMultiOptionLabels(fieldMap.nextActions, clinicalFormState.nextActions);
    const referralDestinations = resolveMultiOptionLabels(fieldMap.referralDestinations, clinicalFormState.referralDestinations);
    const emergencyFlags = resolveMultiOptionLabels(fieldMap.emergencyFlags, clinicalFormState.emergencyFlags);
    const followUpInterval = resolveOptionLabel(fieldMap.followUpInterval, clinicalFormState.followUpInterval);
    const targetAchievement = resolveOptionLabel(fieldMap.targetAchievement, clinicalFormState.targetAchievement);
    const confirmMethods = resolveMultiOptionLabels(fieldMap.confirmMethod, clinicalFormState.confirmMethod);
    const hmodFindings = resolveMultiOptionLabels(fieldMap.hmodFindings, clinicalFormState.hmodFindings);
    const requiredLabs = resolveMultiOptionLabels(fieldMap.requiredLabs, clinicalFormState.requiredLabs);
    const safetyChecks = resolveMultiOptionLabels(fieldMap.drugSafetyChecks, clinicalFormState.drugSafetyChecks);
    const clinicalCheckpoints = resolveMultiOptionLabels(fieldMap.clinicalCheckpoints, clinicalFormState.clinicalCheckpoints);
    const patientLeafletItems = resolveMultiOptionLabels(fieldMap.patientLeafletItems, clinicalFormState.patientLeafletItems);
    const adherencePlan = resolveMultiOptionLabels(fieldMap.adherencePlan, clinicalFormState.adherencePlan);
    const serviceDetailFocus = resolveOptionLabel(fieldMap.serviceDetailFocus, clinicalFormState.serviceDetailFocus);
    const officeBp = clinicalFormState.officeBp || patient.huyetAp || '-';
    const homeBp = clinicalFormState.homeBp || 'Chưa ghi nhận';

    recommendedOrders = [
      icd10Mapping ? `Pathway tải từ ICD10: ${icd10Mapping}` : null,
      `${medicationStep || 'Khởi trị thuốc theo bậc điều trị phù hợp'}`,
      ...requiredLabs.map((item) => `Cận lâm sàng / dịch vụ: ${item}`),
      ...medicationClasses.map((item) => `Nhóm thuốc: ${item}`),
      ...lifestyleInterventions.map((item) => `Lối sống: ${item}`),
      ...nextActions.map((item) => `Kế hoạch tiếp theo: ${item}`),
    ].filter(Boolean);

    carePlan = [
      `HA phòng khám hiện tại ${officeBp}; HBPM/ABPM ${homeBp}.`,
      htaGrade ? `Phân độ hiện tại: ${htaGrade}.` : '',
      cvRisk ? `Nguy cơ tim mạch: ${cvRisk}.` : '',
      targetProfile ? `Mục tiêu huyết áp đang chọn: ${targetProfile}.` : '',
      confirmMethods.length > 0 ? `Đã sử dụng phương thức xác nhận: ${confirmMethods.join(', ')}.` : '',
      clinicalCheckpoints.length > 0 ? `Stick Box lâm sàng đã tick: ${clinicalCheckpoints.join(', ')}.` : '',
      serviceDetailFocus ? `Popup dịch vụ / EBM đang theo dõi: ${serviceDetailFocus}.` : '',
      targetAchievement ? `Đánh giá hiện tại: ${targetAchievement}.` : '',
      referralDestinations.length > 0 ? `Cần phối hợp / chuyển chuyên khoa: ${referralDestinations.join(', ')}.` : '',
      clinicalFormState.followupNotes || outputTemplate.carePlanByEncounter?.[encounterKey] || '',
    ].filter(Boolean).join(' ');

    return {
      mucTieu: [
        ...(outputTemplate.mucTieu || []),
        targetProfile ? `Đích kiểm soát huyết áp: ${targetProfile}.` : null,
      ].filter(Boolean),
      thuoc: recommendedOrders.length > 0 ? recommendedOrders : ['Chuẩn hóa điều trị lối sống và ưu tiên SPC phù hợp.'],
      dinhDuong: carePlanNote,
      canhBao: [
        ...(emergencyFlags.length > 0 ? [`Dấu hiệu cần nhập viện / cấp cứu: ${emergencyFlags.join(', ')}.`] : []),
        ...(hmodFindings.length > 0 ? [`Tổn thương cơ quan đích cần theo dõi: ${hmodFindings.join(', ')}.`] : []),
        ...(unmetLabs.length > 0 ? [`Cận lâm sàng cần theo dõi thêm: ${unmetLabs.join(', ')}.`] : []),
        ...(safetyChecks.length > 0 ? [`Điểm kiểm an toàn đã chọn: ${safetyChecks.join(', ')}.`] : []),
        ...(adherencePlan.length > 0 ? [`Biện pháp tăng tuân thủ: ${adherencePlan.join(', ')}.`] : []),
      ].filter(Boolean),
      loiKhuyen: clinicalFormState.homeBpTraining
        ? `${outputTemplate.loiKhuyen || ''} Người bệnh đã được huấn luyện HBPM và cần mang sổ đo HA ở mỗi lần tái khám. Bản in bệnh nhân gồm: ${patientLeafletItems.join(', ') || 'hướng dẫn thuốc và tái khám'}.`.trim()
        : outputTemplate.loiKhuyen || 'Cần hướng dẫn người bệnh đo HA tại nhà và nhận biết dấu hiệu cấp cứu.',
      taiKham: followUpInterval || outputTemplate.taiKham || 'Tái khám theo lịch hẹn của pathway THA.',
      emergencyBox: outputTemplate.emergencyBox || 'Đến cấp cứu ngay nếu có dấu hiệu thần kinh, tim phổi hoặc huyết áp tăng rất cao kèm triệu chứng.',
      varianceCode,
    };
  }

  return {
    mucTieu: outputTemplate.mucTieu?.length > 0 ? outputTemplate.mucTieu : [
      'Đi đúng workflow 20 bước theo phiên bản quy trình đang kích hoạt.',
      'Bảo đảm các điểm chạm ngoại trú, nội trú và ra viện được bàn giao đầy đủ.',
      'Giảm sai lệch giữa chỉ định, vận hành và đầu ra cho người bệnh.',
    ],
    thuoc: recommendedOrders,
    dinhDuong: carePlanNote,
    canhBao: unmetLabs.length > 0 ? [`Cần theo dõi sát: ${unmetLabs.join(', ')}.`] : ['Không ghi nhận red flag mới.'],
    loiKhuyen: outputTemplate.loiKhuyen || 'Giữ liên lạc với đơn vị điều phối, mang đủ giấy tờ HIS và thực hiện đúng mốc hẹn của quy trình.',
    taiKham: outputTemplate.taiKham || 'Tái khám theo lịch đã được workflow tạo sau khi hoàn tất bước bàn giao.',
    emergencyBox: outputTemplate.emergencyBox || 'Quay lại bệnh viện ngay nếu có dấu hiệu nặng lên, không dung nạp điều trị hoặc được HIS liên hệ tái đánh giá gấp.',
    varianceCode,
  };
}

export function cpGeneratePatientPlanHtml({ patient = {}, summary = {}, pathwayName = '', specialtyLabel = '', labs = [], varianceTag = '' } = {}) {
  const labRows = labs.map((item) => {
    const review = evaluateCpwLab(item);
    return `
      <tr>
        <td>${escapeHtml(item.label)}</td>
        <td>${escapeHtml(`${item.value} ${item.unit}`)}</td>
        <td>${escapeHtml(item.goalText)}</td>
        <td>${escapeHtml(review.note)}</td>
      </tr>`;
  }).join('');

  const renderList = (items = []) => items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');

  return `<!DOCTYPE html>
  <html lang="vi">
    <head>
      <meta charset="UTF-8" />
      <title>${escapeHtml(pathwayName)} - ${escapeHtml(patient.tenBN || '')}</title>
      <style>
        body { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: ${COLORS.primaryLight}; color: #1f2937; padding: 24px; }
        .sheet { max-width: 900px; margin: 0 auto; background: rgba(255,255,255,0.96); border: 1px solid rgba(214,51,132,0.15); border-radius: 24px; padding: 28px; }
        .hero { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
        .brand { color: ${COLORS.primaryDark}; font-size: 28px; font-weight: 800; }
        .pill { display: inline-block; padding: 6px 12px; border-radius: 999px; background: ${COLORS.primary}; color: #fff; font-weight: 700; font-size: 12px; }
        .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-top: 18px; }
        .card { background: rgba(252,231,243,0.55); border: 1px solid rgba(214,51,132,0.12); border-radius: 16px; padding: 14px; }
        h2 { font-size: 16px; color: ${COLORS.primaryDark}; margin: 0 0 8px; }
        p, li { font-size: 13px; line-height: 1.6; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #f3d3e4; padding: 10px; text-align: left; font-size: 12px; }
        th { background: ${COLORS.primaryLight}; color: ${COLORS.primaryDark}; }
        .emergency { margin-top: 18px; border: 1px solid #fca5a5; background: rgba(255,255,255,0.95); border-radius: 16px; padding: 14px; }
        .emergency h2 { color: ${COLORS.danger}; }
      </style>
    </head>
    <body>
      <div class="sheet">
        <div class="hero">
          <div>
            <div class="brand">${escapeHtml(pathwayName || 'Clinical Pathway')}</div>
            <p>Bệnh nhân: <strong>${escapeHtml(patient.tenBN || '')}</strong> | Mã BN: <strong>${escapeHtml(patient.maBN || '')}</strong></p>
            <p>Khoa: ${escapeHtml(patient.khoaPhong || '')} | Luồng quy trình đang áp dụng: ${escapeHtml(specialtyLabel || '')}</p>
          </div>
          <span class="pill">${escapeHtml(varianceTag || summary.varianceCode || 'CPW')}</span>
        </div>

        <div class="grid">
          <div class="card">
            <h2>Mục tiêu điều trị</h2>
            <ul>${renderList(summary.mucTieu || [])}</ul>
          </div>
          <div class="card">
            <h2>Can thiệp / Order set</h2>
            <ul>${renderList(summary.thuoc || [])}</ul>
          </div>
          <div class="card">
            <h2>Kế hoạch chăm sóc / điều phối</h2>
            <p>${escapeHtml(summary.dinhDuong || '')}</p>
          </div>
          <div class="card">
            <h2>Lời khuyên và tái khám</h2>
            <p>${escapeHtml(summary.loiKhuyen || '')}</p>
            <p><strong>Tái khám:</strong> ${escapeHtml(summary.taiKham || '')}</p>
          </div>
        </div>

        <div class="card" style="margin-top: 14px;">
          <h2>Chỉ số cận lâm sàng</h2>
          <table>
            <thead>
              <tr>
                <th>Chỉ số</th>
                <th>Giá trị</th>
                <th>Mục tiêu</th>
                <th>Đánh giá</th>
              </tr>
            </thead>
            <tbody>${labRows}</tbody>
          </table>
        </div>

        <div class="card" style="margin-top: 14px;">
          <h2>Cảnh báo đỏ</h2>
          <ul>${renderList(summary.canhBao || [])}</ul>
        </div>

        <div class="emergency">
          <h2>Emergency Box</h2>
          <p>${escapeHtml(summary.emergencyBox || '')}</p>
        </div>
      </div>
    </body>
  </html>`;
}

export async function cpPrintPatientPlan({ html = '' } = {}) {
  if (Platform.OS === 'web') {
    const printWindow = globalThis.window?.open('', '_blank');
    if (!printWindow) throw new Error('Trình duyệt đang chặn popup in ấn.');
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    return { success: true, mode: 'web' };
  }

  const Print = await import('expo-print');
  await Print.printAsync({ html });
  return { success: true, mode: 'mobile' };
}