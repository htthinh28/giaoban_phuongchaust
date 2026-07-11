import React, { useEffect, useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { usePersistentWebRouteState } from '../../tien-ich/dieu-huong-web';
import {
  BODY_FONT,
  BUILDER_JSON_EXAMPLE,
  buildWorkflowFormState,
  buildPatientContextForWorkflow,
  COLORS,
  DEFAULT_WORKFLOW_ID,
  DEFAULT_PATIENT_CONTEXT,
  getWorkflowFormSectionsByWorkspace,
  INITIAL_CHECKLIST,
  INITIAL_RULE_CHECKS,
  layDanhMucWorkflow,
  layTemplateWorkflow,
  MONO_FONT,
  TEMPLATE_20_MUC,
  TITLE_FONT,
  WORKSPACES,
} from './cp_template';
import {
  cpDongBoBenhNhanHIS,
  cpLayChiSoCanLamSang,
  cpLayLichSuTiepNhanHIS,
  cpLayNhatKyDongBo,
  cpLayTemplateCMS,
  cpLuuPatientOutput,
  cpLuuVariance,
  cpPushOrderSet,
} from './cp_api';
import {
  cpBuildPatientSummary,
  cpGeneratePatientPlanHtml,
  cpPrintPatientPlan,
  inferCpwVarianceTag,
} from './cp_output';
import CpPatientOutputPreview from './cp_PatientOutputPreview';

function toneStyle(tone) {
  if (tone === 'good') return { bg: '#dcfce7', text: COLORS.success, border: '#86efac' };
  if (tone === 'warning') return { bg: '#fef3c7', text: COLORS.warning, border: '#fcd34d' };
  if (tone === 'danger') return { bg: '#fee2e2', text: COLORS.danger, border: '#fca5a5' };
  if (tone === 'info') return { bg: '#dbeafe', text: COLORS.info, border: '#93c5fd' };
  return { bg: '#f3f4f6', text: COLORS.textMuted, border: '#d1d5db' };
}

/** Thu gọn UI Clinical Pathway — ít padding, chữ nhỏ hơn, field thấp hơn */
const CP = {
  padXs: 4,
  padSm: 6,
  padMd: 8,
  padLg: 10,
  gapSm: 5,
  gapMd: 7,
  gapLg: 8,
  radSm: 10,
  radMd: 12,
  radLg: 14,
  chipW: 152,
  inMin: 30,
  inPadV: 5,
  inFs: 11,
  taSm: 52,
  taMd: 72,
  taLg: 88,
  btnMin: 30,
  choiceMin: 30,
  hdrTitle: 16,
};

function showMessage(title, message) {
  if (Platform.OS === 'web') {
    globalThis.alert(`${title}\n${message}`);
    return;
  }
}

function GlassCard({ title, subtitle, right, children }) {
  return (
    <View style={styles.card}>
      {(title || subtitle || right) ? (
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderMain}>
            {title ? <Text style={styles.cardTitle}>{title}</Text> : null}
            {subtitle ? <Text style={styles.cardSubtitle}>{subtitle}</Text> : null}
          </View>
          {right}
        </View>
      ) : null}
      {children}
    </View>
  );
}

function InfoPill({ label, tone = 'neutral' }) {
  const toneCfg = toneStyle(tone);
  return (
    <View style={[styles.pill, { backgroundColor: toneCfg.bg, borderColor: toneCfg.border }]}>
      <Text style={[styles.pillText, { color: toneCfg.text }]}>{label}</Text>
    </View>
  );
}

function StatusRow({ label, value, tone }) {
  return (
    <View style={styles.statusRow}>
      <Text style={styles.statusLabel}>{label}</Text>
      <InfoPill label={value} tone={tone} />
    </View>
  );
}

function WorkspaceChip({ workspace, active, onPress, disabled }) {
  return (
    <TouchableOpacity
      onPress={disabled ? undefined : onPress}
      activeOpacity={disabled ? 1 : 0.85}
      style={[styles.workspaceChip, active && styles.workspaceChipActive, disabled && styles.workspaceChipDisabled]}
    >
      <Text style={styles.workspaceChipIcon}>{workspace.icon}</Text>
      <Text style={[styles.workspaceChipShort, active && styles.workspaceChipShortActive]}>{workspace.short}</Text>
      <Text style={[styles.workspaceChipTitle, active && styles.workspaceChipTitleActive]}>{workspace.title}</Text>
      <Text style={styles.workspaceChipRange}>Mục {workspace.range}</Text>
    </TouchableOpacity>
  );
}

function collectTemplateRuleKeys(template) {
  const keys = new Set(Object.keys(INITIAL_RULE_CHECKS));
  Object.values(template?.specialties || {}).forEach((specialty) => {
    (specialty?.nodes || []).forEach((node) => {
      const ruleKey = node?.pre_requisite_check?.key;
      if (ruleKey) keys.add(ruleKey);
    });
  });
  return Array.from(keys);
}

function buildRuleCheckState(template, previousState = {}) {
  return collectTemplateRuleKeys(template).reduce((acc, key) => {
    acc[key] = previousState[key] ?? INITIAL_RULE_CHECKS[key] ?? false;
    return acc;
  }, {});
}

function buildChecklistState(template, previousState = {}) {
  return (template?.hardStops || []).reduce((acc, item) => {
    acc[item.id] = previousState[item.id] ?? INITIAL_CHECKLIST[item.id] ?? false;
    return acc;
  }, {});
}

function buildDefaultComorbidities(template, previousState = []) {
  const comorbidityIds = (template?.comorbidities || []).map((item) => item.id);
  const validSelected = previousState.filter((item) => comorbidityIds.includes(item));
  if (validSelected.length > 0) return validSelected;
  const templateDefaults = (template?.defaultSelectedComorbidities || []).filter((item) => comorbidityIds.includes(item));
  if (templateDefaults.length > 0) return templateDefaults;
  return comorbidityIds.slice(0, 2);
}

function displayValue(value, fallback = 'Chưa có dữ liệu') {
  return value === null || value === undefined || value === '' ? fallback : String(value);
}

function formatDateTime(value) {
  if (!value) return 'Chưa ghi nhận';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('vi-VN');
}

function chuanHoaGioiTinh(value = '') {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .trim()
    .toLowerCase();
}

function tinhBmiTheoCanNangChieuCao(canNang, chieuCao) {
  const weight = Number.parseFloat(String(canNang || '').replace(',', '.'));
  const heightCm = Number.parseFloat(String(chieuCao || '').replace(',', '.'));
  if (!Number.isFinite(weight) || !Number.isFinite(heightCm) || weight <= 0 || heightCm <= 0) {
    return '';
  }
  const heightM = heightCm / 100;
  return (weight / (heightM * heightM)).toFixed(1);
}

const WORKFLOW_FORM_TEMPLATE_SCOPE = {
  HTN_SCOPE: { chapter: 'I, III, IV', title: 'Thông tin chung - Tiêu chuẩn áp dụng - Tiêu chuẩn nhập viện' },
  HTN_INITIAL_ASSESSMENT: { chapter: 'V', title: 'Đánh giá ban đầu và sàng lọc điều dưỡng' },
  HTN_DIAGNOSTIC_FLOW: { chapter: 'II, VI', title: 'Mục tiêu điều trị và phân tầng mức độ bệnh' },
  HTN_SAFETY: { chapter: 'XI, XVI', title: 'Điểm kiểm soát an toàn và checklist thực thi' },
  HTN_TREATMENT_PLAN: { chapter: 'VII, VIII, IX, X', title: 'Lưu đồ tổng thể, quy trình điều trị, cận lâm sàng và chăm sóc' },
  HTN_FOLLOW_UP: { chapter: 'XII, XIII, XIV', title: 'Biến chứng, tiêu chuẩn xuất viện, giáo dục sức khỏe và theo dõi' },
  HTN_QUALITY: { chapter: 'XV, XVII, XVIII, XIX, XX', title: 'KPI, variance management, phụ lục, tài liệu tham khảo và audit triển khai' },
};

function resolveWorkflowSectionTemplateScope(section = {}, workspaceItems = []) {
  const directScope = WORKFLOW_FORM_TEMPLATE_SCOPE[section.id];
  if (directScope) {
    return directScope;
  }

  const fallbackChapter = workspaceItems.map((item) => item.id).join(', ') || section.workspace || 'CP';
  const fallbackTitle = workspaceItems.map((item) => item.name).join(' | ') || section.title || 'Clinical Pathway Template 2.0';
  return { chapter: fallbackChapter, title: fallbackTitle };
}

function workflowFieldWidthStyle(field = {}) {
  if (field.type === 'textarea' || field.type === 'multi_select') {
    return { width: '100%' };
  }

  if (field.type === 'single_select' && Array.isArray(field.options) && field.options.length > 2) {
    return { width: '100%' };
  }

  return { width: '48%' };
}

export default function CpManHinhChinh() {
  const workflowCatalog = useMemo(() => layDanhMucWorkflow(), []);
  const [workflowId, setWorkflowId] = usePersistentWebRouteState('cpwWorkflow', DEFAULT_WORKFLOW_ID, workflowCatalog.map((item) => item.id));
  const workflowFallbackTemplate = useMemo(() => layTemplateWorkflow(workflowId), [workflowId]);
  const [runtimeTemplate, setRuntimeTemplate] = useState(workflowFallbackTemplate);
  const specialtyKeys = useMemo(() => Object.keys(runtimeTemplate.specialties || {}), [runtimeTemplate]);
  const [workspaceId, setWorkspaceId] = usePersistentWebRouteState('cpwWorkspace', 'TIEP_NHAN', WORKSPACES.map((item) => item.id));
  const [specialtyId, setSpecialtyId] = usePersistentWebRouteState('cpwSpecialty', runtimeTemplate.defaultSpecialtyId || specialtyKeys[0] || 'DIEU_PHOI', specialtyKeys);
  const [outputView, setOutputView] = usePersistentWebRouteState('cpwOutputView', 'SUMMARY', ['SUMMARY', 'PREVIEW']);

  const [templateSource, setTemplateSource] = useState('LOCAL_TEMPLATE');
  const [, setTemplateMeta] = useState(null);
  const [patientContext, setPatientContext] = useState(() => buildPatientContextForWorkflow(DEFAULT_PATIENT_CONTEXT, workflowFallbackTemplate));
  const [labMetrics, setLabMetrics] = useState(workflowFallbackTemplate.fetchedLabs);
  const [selectedComorbidities, setSelectedComorbidities] = useState(() => buildDefaultComorbidities(workflowFallbackTemplate, []));
  const [ruleChecks, setRuleChecks] = useState(() => buildRuleCheckState(workflowFallbackTemplate, INITIAL_RULE_CHECKS));
  const [safetyChecklist, setSafetyChecklist] = useState(() => buildChecklistState(workflowFallbackTemplate, INITIAL_CHECKLIST));
  const [workflowFormState, setWorkflowFormState] = useState(() => buildWorkflowFormState(workflowFallbackTemplate, {}));
  const [varianceReason, setVarianceReason] = useState(workflowFallbackTemplate.defaultVarianceReason || 'Người bệnh cần lùi workflow để chờ đủ điều kiện HIS.');
  const [varianceCode, setVarianceCode] = useState(workflowFallbackTemplate.defaultVarianceCode || 'VAR_WORKFLOW_DELAY');
  const [voiceDraftUsed, setVoiceDraftUsed] = useState(false);
  const [blockedMessage, setBlockedMessage] = useState('');
  const [selectedReference, setSelectedReference] = useState(null);
  const [pushedOrders, setPushedOrders] = useState([]);
  const [auditItems, setAuditItems] = useState([]);
  const [lastOutputHtml, setLastOutputHtml] = useState('');
  const [lastOutputMeta, setLastOutputMeta] = useState(null);
  const [hisSource, setHisSource] = useState('TEMPLATE');
  const [labSource, setLabSource] = useState('TEMPLATE');
  const [patientVisitHistory, setPatientVisitHistory] = useState([]);
  const [loadingHIS, setLoadingHIS] = useState(false);
  const [, setLoadingLabs] = useState(false);
  const [savingVariance, setSavingVariance] = useState(false);
  const [printingOutput, setPrintingOutput] = useState(false);
  const [showPatientReceptionInfo, setShowPatientReceptionInfo] = useState(false);

  const specialty = runtimeTemplate.specialties?.[specialtyId] || runtimeTemplate.specialties?.[specialtyKeys[0]] || Object.values(runtimeTemplate.specialties || {})[0] || { label: '-', summary: '', nodes: [] };
  const workspaceItems = TEMPLATE_20_MUC.filter((item) => item.workspace === workspaceId);
  const varianceInsight = useMemo(() => inferCpwVarianceTag(varianceReason), [varianceReason]);
  const workflowFormSections = useMemo(() => getWorkflowFormSectionsByWorkspace(runtimeTemplate, workspaceId), [runtimeTemplate, workspaceId]);
  const checklistDone = Object.values(safetyChecklist).filter(Boolean).length;
  const checklistRequired = runtimeTemplate.hardStops.length;
  const isChecklistComplete = checklistDone === checklistRequired;
  const outputReady = Boolean(lastOutputMeta || lastOutputHtml);
  const diagnosisStickCount = [
    ...(Array.isArray(workflowFormState.clinicalCheckpoints) ? workflowFormState.clinicalCheckpoints : []),
    ...(Array.isArray(workflowFormState.jciSafety) ? workflowFormState.jciSafety : []),
    ...(Array.isArray(workflowFormState.executionChecklist) ? workflowFormState.executionChecklist : []),
  ].length;
  const visibleNodes = (specialty.nodes || []).filter((node) => !node.requiresComorbidity || selectedComorbidities.includes(node.requiresComorbidity));
  const patientSummary = useMemo(() => cpBuildPatientSummary({
    template: runtimeTemplate,
    patient: patientContext,
    labs: labMetrics,
    selectedComorbidities,
    completedOrders: pushedOrders,
    varianceCode,
    clinicalFormState: workflowFormState,
  }), [runtimeTemplate, patientContext, labMetrics, selectedComorbidities, pushedOrders, varianceCode, workflowFormState]);

  const patientReceptionSummary = useMemo(() => {
    const summaryItems = [
      patientContext.tenBN || 'Chưa cập nhật họ tên',
      patientContext.maBN ? `Mã BN: ${patientContext.maBN}` : null,
      patientContext.soCCCD ? `CCCD: ${patientContext.soCCCD}` : null,
      patientContext.khoaPhong || null,
    ];
    return summaryItems.filter(Boolean).join(' | ');
  }, [patientContext.khoaPhong, patientContext.maBN, patientContext.soCCCD, patientContext.tenBN]);

  const builderRuntimeNote = JSON.stringify(BUILDER_JSON_EXAMPLE, null, 2);

  useEffect(() => {
    setRuleChecks((prev) => buildRuleCheckState(runtimeTemplate, prev));
    setSafetyChecklist((prev) => buildChecklistState(runtimeTemplate, prev));
    setSelectedComorbidities((prev) => buildDefaultComorbidities(runtimeTemplate, prev));
    setWorkflowFormState((prev) => buildWorkflowFormState(runtimeTemplate, prev));
    setVarianceReason(runtimeTemplate.defaultVarianceReason || 'Người bệnh cần lùi workflow để chờ đủ điều kiện HIS.');
    setVarianceCode(runtimeTemplate.defaultVarianceCode || 'VAR_WORKFLOW_DELAY');
    setVoiceDraftUsed(false);
  }, [runtimeTemplate]);

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      const fallbackTemplate = layTemplateWorkflow(workflowId);
      const fallbackPatient = buildPatientContextForWorkflow(DEFAULT_PATIENT_CONTEXT, fallbackTemplate);

      setRuntimeTemplate(fallbackTemplate);
      setPatientContext(fallbackPatient);
      setLabMetrics(fallbackTemplate.fetchedLabs || []);
      setTemplateSource('LOCAL_TEMPLATE');
      setTemplateMeta(null);

      const templateSync = await cpLayTemplateCMS({
        templateId: workflowId,
        fallbackTemplate: fallbackTemplate,
      });
      if (!active) return;
      const nextTemplate = templateSync.template || fallbackTemplate;
      setRuntimeTemplate(nextTemplate);
      setTemplateSource(templateSync.source);
      setTemplateMeta(templateSync.meta);

      setLoadingHIS(true);
      const patientSync = await cpDongBoBenhNhanHIS({
        maBN: fallbackPatient.maBN,
        soCCCD: fallbackPatient.soCCCD,
        fallback: fallbackPatient,
      });
      if (!active) return;
      const runtimePatient = buildPatientContextForWorkflow(patientSync.data, nextTemplate);
      if (runtimePatient.pathwayId && runtimePatient.pathwayId !== workflowId) {
        setWorkflowId(runtimePatient.pathwayId);
        setLoadingHIS(false);
        return;
      }
      setPatientContext(runtimePatient);
      setHisSource(patientSync.source);

      const historySync = await cpLayLichSuTiepNhanHIS({
        maBN: runtimePatient.maBN,
        soCCCD: runtimePatient.soCCCD,
      });
      if (!active) return;
      setPatientVisitHistory(historySync.visits || []);
      setLoadingHIS(false);

      setLoadingLabs(true);
      const labSync = await cpLayChiSoCanLamSang({ patient: runtimePatient, templateLabs: nextTemplate.fetchedLabs || [] });
      if (!active) return;
      setLabMetrics(labSync.labs);
      setLabSource(labSync.source);
      setLoadingLabs(false);

      const logs = await cpLayNhatKyDongBo(runtimePatient.maBN);
      if (!active) return;
      setAuditItems(logs);
    };

    bootstrap();
    return () => {
      active = false;
    };
  }, [workflowId, setWorkflowId]);

  const refreshAudit = async (maBN = patientContext.maBN) => {
    const logs = await cpLayNhatKyDongBo(maBN);
    setAuditItems(logs);
  };

  const handleSyncHIS = async () => {
    setLoadingHIS(true);
    const result = await cpDongBoBenhNhanHIS({
      maBN: patientContext.maBN,
      soCCCD: patientContext.soCCCD,
      fallback: patientContext,
    });
    const nextPatient = buildPatientContextForWorkflow(result.data, runtimeTemplate);
    if (nextPatient.pathwayId && nextPatient.pathwayId !== workflowId) {
      setWorkflowId(nextPatient.pathwayId);
      setLoadingHIS(false);
      showMessage('Điều phối workflow', `HIS đề xuất chuyển sang workflow ${nextPatient.pathwayId}. Module đang tải lại cấu hình phù hợp.`);
      return;
    }
    setPatientContext(nextPatient);
    setHisSource(result.source);

    const historySync = await cpLayLichSuTiepNhanHIS({
      maBN: nextPatient.maBN,
      soCCCD: nextPatient.soCCCD,
    });
    setPatientVisitHistory(historySync.visits || []);
    setLoadingHIS(false);
    await refreshAudit(nextPatient.maBN);
    showMessage('Đồng bộ HIS', result.source === 'HIS' ? 'Đã đồng bộ thông tin bệnh nhân từ HIS.' : 'Không tìm thấy dữ liệu HIS, đang dùng dữ liệu fallback.');
  };

  const handleWorkspaceChange = (nextId) => {
    if (nextId === 'PDF' && !isChecklistComplete) {
      setBlockedMessage('Bước 4 đang khóa. Hoàn tất các Stick Box an toàn và checklist JCI trước khi biên dịch hồ sơ PDF.');
      setWorkspaceId('CHAN_DOAN');
      return;
    }
    if (nextId === 'QLCL' && !outputReady) {
      setBlockedMessage('Bước 5 đang khóa. Hãy hoàn tất Pathway và sinh hồ sơ PDF / Patient Output ở Bước 4 trước.');
      setWorkspaceId('PDF');
      return;
    }
    setBlockedMessage('');
    setWorkspaceId(nextId);
  };

  const toggleRuleCheck = (key) => {
    setRuleChecks((prev) => ({ ...prev, [key]: !prev[key] }));
    setBlockedMessage('');
  };

  const toggleChecklist = (key) => {
    setSafetyChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
    setBlockedMessage('');
  };

  const setWorkflowFieldValue = (fieldId, nextValue) => {
    setWorkflowFormState((prev) => ({ ...prev, [fieldId]: nextValue }));
    setBlockedMessage('');
  };

  const updatePatientContextField = (fieldName, nextValue) => {
    setPatientContext((prev) => buildPatientContextForWorkflow({
      ...prev,
      [fieldName]: nextValue,
    }, runtimeTemplate));
    setBlockedMessage('');
  };

  const getWorkflowFieldText = (fieldId, fallbackValue = '') => String(workflowFormState[fieldId] ?? fallbackValue);

  const handleQrCccdImport = () => {
    const rawQr = getWorkflowFieldText('qrCccdPayload').trim();
    if (!rawQr) {
      showMessage('Nhận từ QR CCCD', 'Vui lòng dán chuỗi QR CCCD vào ô "Dán chuỗi QR CCCD" trước khi nhận dữ liệu.');
      return;
    }

    const parts = rawQr.split('|').map((item) => item.trim()).filter(Boolean);
    if (parts.length < 2) {
      updatePatientContextField('soCCCD', rawQr);
      showMessage('Nhận từ QR CCCD', 'Đã nhận chuỗi QR CCCD và cập nhật vào trường Số CCCD.');
      return;
    }

    setPatientContext((prev) => buildPatientContextForWorkflow({
      ...prev,
      soCCCD: parts[0] || prev.soCCCD,
      tenBN: parts[1] || prev.tenBN,
      ngaySinh: parts[2] || prev.ngaySinh,
      gioiTinh: parts[3] || prev.gioiTinh,
      diaChi_phuong: parts[5] || prev.diaChi_phuong,
    }, runtimeTemplate));
    setBlockedMessage('');
    showMessage('Nhận từ QR CCCD', 'Đã nhận và cập nhật dữ liệu hành chính từ chuỗi QR CCCD.');
  };

  const renderPatientInputField = ({ label, fieldName, value, placeholder, width = '48%', keyboardType = 'default' }) => (
    <View style={[styles.patientFieldWrap, { width }]}>
      <Text style={styles.patientFieldLabel}>{label}</Text>
      <TextInput
        style={styles.patientFieldInput}
        value={String(value ?? '')}
        onChangeText={(text) => updatePatientContextField(fieldName, text)}
        placeholder={placeholder}
        placeholderTextColor="#000000"
        keyboardType={keyboardType}
      />
    </View>
  );

  const renderWorkflowTextField = ({ label, fieldId, placeholder, fallbackValue = '', width = '48%', keyboardType = 'default', multiline = false }) => (
    <View style={[styles.patientFieldWrap, { width }]}>
      <Text style={styles.patientFieldLabel}>{label}</Text>
      <TextInput
        style={[styles.patientFieldInput, multiline && styles.patientFieldTextArea]}
        value={getWorkflowFieldText(fieldId, fallbackValue)}
        onChangeText={(text) => setWorkflowFieldValue(fieldId, text)}
        placeholder={placeholder}
        placeholderTextColor="#000000"
        keyboardType={keyboardType}
        multiline={multiline}
      />
    </View>
  );

  const renderChoiceButtons = ({ label, fieldId, options, fallbackValue = '', width = '48%' }) => {
    const currentValue = getWorkflowFieldText(fieldId, fallbackValue);
    return (
      <View style={[styles.patientFieldWrap, { width }]}>
        <Text style={styles.patientFieldLabel}>{label}</Text>
        <View style={styles.choiceButtonRow}>
          {options.map((option) => {
            const active = currentValue === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.choiceButton,
                  active && styles.choiceButtonActive,
                  option.tone === 'danger' && active && styles.choiceButtonDanger,
                  option.tone === 'warning' && active && styles.choiceButtonWarning,
                  option.tone === 'good' && active && styles.choiceButtonGood,
                ]}
                onPress={() => setWorkflowFieldValue(fieldId, option.value)}
                activeOpacity={0.85}
              >
                <Text style={[styles.choiceButtonText, active && styles.choiceButtonTextActive]}>{option.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const toggleWorkflowMultiValue = (fieldId, optionValue) => {
    setWorkflowFormState((prev) => {
      const current = Array.isArray(prev[fieldId]) ? prev[fieldId] : [];
      const next = current.includes(optionValue)
        ? current.filter((item) => item !== optionValue)
        : [...current, optionValue];
      return { ...prev, [fieldId]: next };
    });
    setBlockedMessage('');
  };

  const handlePushOrder = async (node) => {
    const guard = node.pre_requisite_check;
    if (guard && guard.required && !ruleChecks[guard.key]) {
      setBlockedMessage(`${node.title}: ${guard.question} Nếu chưa xác nhận thì hệ thống chặn push Order Set.`);
      return;
    }

    const saved = await cpPushOrderSet({
      patient: patientContext,
      specialtyId,
      workflowId: runtimeTemplate.workflowId,
      workflowName: runtimeTemplate.workflowName,
      node,
      varianceCode: node?.variance?.sync_to_emr_code || varianceCode,
    });

    setBlockedMessage('');
    setPushedOrders((prev) => {
      const next = [...prev];
      (node.orders || []).forEach((order) => {
        if (!next.includes(order)) next.push(order);
      });
      return next;
    });
    if (saved.varianceCode) setVarianceCode(saved.varianceCode);
    await refreshAudit(patientContext.maBN);
    showMessage('Order Set', `Đã đưa ${node.title} vào hàng đợi EMR/HIS.`);
  };

  const useVoiceDraft = () => {
    setVoiceDraftUsed(true);
    setVarianceReason(runtimeTemplate.defaultVoiceDraftReason || 'Voice note: workflow phải tạm lùi do người bệnh chưa đủ điều kiện kích hoạt bước tiếp theo trên HIS.');
    setVarianceCode(runtimeTemplate.defaultVarianceCode || 'VAR_WORKFLOW_DELAY');
  };

  const advanceToOutput = () => {
    if (!isChecklistComplete) {
      setBlockedMessage('Bước 4 đang bị khóa. Phải tick đủ checklist an toàn và Stick Box thực thi trước khi tổng hợp PDF.');
      return;
    }
    setBlockedMessage('');
    setWorkspaceId('PDF');
  };

  const renderWorkflowFormField = (field) => {
    const value = workflowFormState[field.id];
    const fieldShellStyle = [styles.formField, workflowFieldWidthStyle(field)];

    if (field.type === 'text') {
      return (
        <View key={field.id} style={fieldShellStyle}>
          <Text style={styles.formLabel}>{field.label}</Text>
          <TextInput
            style={styles.formInput}
            value={value || ''}
            onChangeText={(text) => setWorkflowFieldValue(field.id, text)}
            placeholder={field.placeholder || field.label}
            placeholderTextColor="#000000"
          />
        </View>
      );
    }

    if (field.type === 'textarea') {
      return (
        <View key={field.id} style={fieldShellStyle}>
          <Text style={styles.formLabel}>{field.label}</Text>
          <TextInput
            style={styles.formTextArea}
            multiline
            value={value || ''}
            onChangeText={(text) => setWorkflowFieldValue(field.id, text)}
            placeholder={field.placeholder || field.label}
            placeholderTextColor="#000000"
          />
        </View>
      );
    }

    if (field.type === 'boolean') {
      const active = Boolean(value);
      return (
        <View key={field.id} style={fieldShellStyle}>
          <Text style={styles.formLabel}>{field.label}</Text>
          <TouchableOpacity style={[styles.booleanBtn, active && styles.booleanBtnActive]} onPress={() => setWorkflowFieldValue(field.id, !active)} activeOpacity={0.9}>
            <View style={[styles.booleanSwitch, active && styles.booleanSwitchActive]}>
              <View style={[styles.booleanSwitchDot, active && styles.booleanSwitchDotActive]} />
            </View>
            <Text style={[styles.booleanBtnText, active && styles.booleanBtnTextActive]}>{active ? 'Đã xác nhận' : 'Chưa xác nhận'}</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (field.type === 'single_select') {
      return (
        <View key={field.id} style={fieldShellStyle}>
          <Text style={styles.formLabel}>{field.label}</Text>
          <View style={styles.formOptionGrid}>
            {(field.options || []).map((option) => {
              const active = value === option.value;
              return (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.formOptionCard, active && styles.formOptionCardActive]}
                  onPress={() => setWorkflowFieldValue(field.id, option.value)}
                  activeOpacity={0.88}
                >
                  <View style={[styles.formOptionBullet, active && styles.formOptionBulletActive]}>
                    <Text style={[styles.formOptionBulletText, active && styles.formOptionBulletTextActive]}>1</Text>
                  </View>
                  <Text style={[styles.formOptionText, active && styles.formOptionTextActive]}>{option.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      );
    }

    if (field.type === 'multi_select') {
      const values = Array.isArray(value) ? value : [];
      return (
        <View key={field.id} style={fieldShellStyle}>
          <Text style={styles.formLabel}>{field.label}</Text>
          <View style={styles.formOptionGrid}>
            {(field.options || []).map((option) => {
              const active = values.includes(option.value);
              return (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.formOptionCard, active && styles.formOptionCardActive]}
                  onPress={() => toggleWorkflowMultiValue(field.id, option.value)}
                  activeOpacity={0.88}
                >
                  <View style={[styles.formOptionCheckbox, active && styles.formOptionCheckboxActive]}>
                    <Text style={[styles.formOptionCheckboxText, active && styles.formOptionCheckboxTextActive]}>{active ? '✓' : ''}</Text>
                  </View>
                  <Text style={[styles.formOptionText, active && styles.formOptionTextActive]}>{option.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      );
    }

    return null;
  };

  const renderWorkflowFormSections = () => {
    if (workflowFormSections.length === 0) return null;

    return (
      <View style={styles.stack16}>
        {workflowFormSections.map((section) => {
          const templateScope = resolveWorkflowSectionTemplateScope(section, workspaceItems);
          return (
            <View key={section.id} style={styles.formTemplateCard}>
              <View style={styles.formTemplateHead}>
                <View style={styles.formTemplateHeadMain}>
                  <View style={styles.formTemplateBadge}>
                    <Text style={styles.formTemplateBadgeText}>Mục {templateScope.chapter}</Text>
                  </View>
                  <Text style={styles.formSectionTitle}>{section.title}</Text>
                  <Text style={styles.formTemplateScopeTitle}>{templateScope.title}</Text>
                  {section.description ? <Text style={styles.formSectionDescription}>{section.description}</Text> : null}
                </View>
                <InfoPill label={`${(section.fields || []).length} trường`} tone="info" />
              </View>

              <View style={styles.workflowFieldGrid}>
                {(section.fields || []).map((field) => renderWorkflowFormField(field))}
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  const handleSaveVariance = async () => {
    setSavingVariance(true);
    const saved = await cpLuuVariance({
      patient: patientContext,
      specialtyId,
      workflowId: runtimeTemplate.workflowId,
      workflowName: runtimeTemplate.workflowName,
      reason: varianceReason,
      varianceCode,
      aiTag: varianceInsight.tag,
    });
    setSavingVariance(false);
    await refreshAudit(patientContext.maBN);
    showMessage('Variance', `Đã đồng bộ variance ${saved.varianceCode} vào hàng đợi EMR.`);
  };

  const handleGenerateOutput = async ({ print } = { print: false }) => {
    setPrintingOutput(true);
    const html = cpGeneratePatientPlanHtml({
      patient: patientContext,
      summary: patientSummary,
      pathwayName: patientContext.pathwayName,
      specialtyLabel: specialty.label,
      labs: labMetrics,
      varianceTag: varianceInsight.tag,
    });

    const saved = await cpLuuPatientOutput({
      patient: patientContext,
      workflowId: runtimeTemplate.workflowId,
      workflowName: runtimeTemplate.workflowName,
      summary: patientSummary,
      html,
      channel: print ? 'PDF' : 'HTML',
    });

    setLastOutputHtml(html);
    setLastOutputMeta(saved);

    if (print) {
      try {
        await cpPrintPatientPlan({ html });
        showMessage('Patient Output', 'Đã mở luồng in HTML/PDF cho kế hoạch chăm sóc.');
      } catch (error) {
        showMessage('In ấn thất bại', error?.message || 'Không thể in tại thời điểm này.');
      }
    } else {
      showMessage('Patient Output', 'Đã sinh HTML kế hoạch chăm sóc và lưu vào kho output.');
    }

    setPrintingOutput(false);
    await refreshAudit(patientContext.maBN);
  };

  const renderAssessWorkspace = () => {
    const bmiValue = tinhBmiTheoCanNangChieuCao(patientContext.canNang, patientContext.chieuCao);

    return (
      <View style={styles.stack16}>
        <GlassCard
          title="Sàng lọc bệnh nhân của điều dưỡng"
          subtitle="Nhập sinh hiệu, cân đo, đánh giá đau, té ngã, nguy cơ tự tử và sàng lọc dinh dưỡng ngay tại bước tiếp nhận."
        >
          <View style={styles.patientFormGrid}>
            {renderPatientInputField({ label: 'Mạch (lần/phút)', fieldName: 'mach', value: patientContext.mach, placeholder: '92', keyboardType: 'numeric' })}
            {renderPatientInputField({ label: 'Huyết áp (mmHg)', fieldName: 'huyetAp', value: patientContext.huyetAp, placeholder: '138/84' })}
            {renderPatientInputField({ label: 'Nhiệt độ (°C)', fieldName: 'nhietDo', value: patientContext.nhietDo, placeholder: '37.0', keyboardType: 'decimal-pad' })}
            {renderPatientInputField({ label: 'Nhịp thở (lần/phút)', fieldName: 'nhipTho', value: patientContext.nhipTho, placeholder: '20', keyboardType: 'numeric' })}
            {renderPatientInputField({ label: 'SpO2 (%)', fieldName: 'spO2', value: patientContext.spO2, placeholder: '98', keyboardType: 'numeric' })}
            {renderPatientInputField({ label: 'Cân nặng (kg)', fieldName: 'canNang', value: patientContext.canNang, placeholder: '65', keyboardType: 'decimal-pad' })}
            {renderPatientInputField({ label: 'Chiều cao (cm)', fieldName: 'chieuCao', value: patientContext.chieuCao, placeholder: '165', keyboardType: 'numeric' })}

            <View style={[styles.patientFieldWrap, { width: '48%' }]}>
              <Text style={styles.patientFieldLabel}>BMI</Text>
              <View style={styles.readonlyValueBox}>
                <Text style={styles.readonlyValueText}>{bmiValue || 'Chưa đủ dữ liệu'}</Text>
              </View>
            </View>

            {renderWorkflowTextField({
              label: 'Đánh giá đau (0-10)',
              fieldId: 'nursePainScore',
              placeholder: 'Ví dụ 3',
              fallbackValue: '3',
              keyboardType: 'numeric',
            })}
            {renderChoiceButtons({
              label: 'Mức đau',
              fieldId: 'nursePainLevel',
              fallbackValue: 'MILD',
              options: [
                { value: 'NONE', label: 'Không đau', tone: 'good' },
                { value: 'MILD', label: 'Nhẹ', tone: 'good' },
                { value: 'MODERATE', label: 'Vừa', tone: 'warning' },
                { value: 'SEVERE', label: 'Nặng', tone: 'danger' },
              ],
            })}
            {renderChoiceButtons({
              label: 'Đánh giá té ngã',
              fieldId: 'nurseFallRisk',
              fallbackValue: 'LOW',
              options: [
                { value: 'LOW', label: 'Thấp', tone: 'good' },
                { value: 'MEDIUM', label: 'Trung bình', tone: 'warning' },
                { value: 'HIGH', label: 'Cao', tone: 'danger' },
              ],
            })}
            {renderChoiceButtons({
              label: 'Đánh giá tự tử',
              fieldId: 'nurseSuicideRisk',
              fallbackValue: 'NO_RISK',
              options: [
                { value: 'NO_RISK', label: 'Không nguy cơ', tone: 'good' },
                { value: 'MONITOR', label: 'Theo dõi', tone: 'warning' },
                { value: 'HIGH_RISK', label: 'Nguy cơ cao', tone: 'danger' },
              ],
            })}
            {renderChoiceButtons({
              label: 'Sàng lọc dinh dưỡng',
              fieldId: 'nutritionScreening',
              fallbackValue: 'NORMAL',
              options: [
                { value: 'NORMAL', label: 'Bình thường', tone: 'good' },
                { value: 'RISK', label: 'Nguy cơ SDD', tone: 'warning' },
                { value: 'MALNUTRITION', label: 'Suy dinh dưỡng', tone: 'danger' },
              ],
              width: '100%',
            })}
            {renderWorkflowTextField({
              label: 'Ghi chú sàng lọc điều dưỡng',
              fieldId: 'nurseScreeningNote',
              placeholder: 'Ghi nhận điểm đau, nguy cơ té ngã/tự tử, can thiệp dinh dưỡng ban đầu...',
              width: '100%',
              multiline: true,
            })}
          </View>
        </GlassCard>

        <GlassCard
          title="Thông tin tiếp nhận bệnh nhân"
          subtitle="Khối này có thể ẩn/hiện để ưu tiên không gian cho thang đo điều dưỡng. Mở khi cần đồng bộ HIS, nhận QR CCCD hoặc chỉnh sửa hành chính."
          right={(
            <View style={styles.cardHeaderActionStack}>
              <InfoPill label={`${patientVisitHistory.length} lượt khám`} tone={patientVisitHistory.length > 0 ? 'info' : 'warning'} />
              <TouchableOpacity
                style={styles.collapseToggleButton}
                onPress={() => setShowPatientReceptionInfo((prev) => !prev)}
                activeOpacity={0.9}
              >
                <Text style={styles.collapseToggleButtonText}>{showPatientReceptionInfo ? 'Ẩn thông tin' : 'Hiện thông tin'}</Text>
              </TouchableOpacity>
            </View>
          )}
        >
          <View style={styles.patientSummaryBar}>
            <Text style={styles.patientSummaryText}>{patientReceptionSummary}</Text>
          </View>

          {!showPatientReceptionInfo ? (
            <Text style={styles.patientSummaryHint}>{'Mở phần này khi cần đồng bộ HIS, nhận dữ liệu từ QR CCCD hoặc chỉnh sửa thông tin tiếp nhận.'}</Text>
          ) : (
            <>
          <View style={styles.quickReceptionBox}>
            {renderPatientInputField({
              label: 'Tiếp nhận hành chính từ HIS / QR CCCD',
              fieldName: 'maBN',
              value: patientContext.maBN,
              placeholder: 'Mã BN HIS để tra cứu nhanh',
              width: '100%',
            })}

            <View style={styles.receptionActionRow}>
              <TouchableOpacity
                style={[styles.syncHisButton, loadingHIS && styles.btnDisabled]}
                onPress={handleSyncHIS}
                disabled={loadingHIS}
                activeOpacity={0.9}
              >
                <Text style={styles.syncHisButtonText}>{loadingHIS ? 'Đang đồng bộ HIS...' : 'Đồng bộ HIS'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.qrImportButton} onPress={handleQrCccdImport} activeOpacity={0.9}>
                <Text style={styles.syncHisButtonText}>Nhận từ QR CCCD</Text>
              </TouchableOpacity>
            </View>

            {renderWorkflowTextField({
              label: 'Dán chuỗi QR CCCD (JSON hoặc key-value...)',
              fieldId: 'qrCccdPayload',
              placeholder: 'Ví dụ: 079168001234|NGUYỄN VĂN A|1968-10-15|Nam|... ',
              width: '100%',
            })}
          </View>

          <View style={styles.patientFormGrid}>
            {renderPatientInputField({ label: 'Mã bệnh nhân', fieldName: 'maBN', value: patientContext.maBN, placeholder: 'BN.00001' })}
            {renderPatientInputField({ label: 'Họ và tên', fieldName: 'tenBN', value: patientContext.tenBN, placeholder: 'Nguyễn Văn A' })}
            {renderPatientInputField({ label: 'Ngày sinh', fieldName: 'ngaySinh', value: patientContext.ngaySinh, placeholder: 'dd/mm/yyyy' })}
            {renderPatientInputField({ label: 'Tuổi', fieldName: 'tuoi', value: patientContext.tuoi, placeholder: '45', keyboardType: 'numeric' })}

            <View style={[styles.patientFieldWrap, { width: '100%' }]}>
              <Text style={styles.patientFieldLabel}>Giới tính</Text>
              <View style={styles.choiceButtonRow}>
                {['Nam', 'Nữ'].map((gioiTinh) => {
                  const active = chuanHoaGioiTinh(patientContext.gioiTinh) === chuanHoaGioiTinh(gioiTinh);
                  return (
                    <TouchableOpacity
                      key={gioiTinh}
                      style={[styles.genderButton, active && styles.genderButtonActive]}
                      onPress={() => updatePatientContextField('gioiTinh', gioiTinh)}
                      activeOpacity={0.9}
                    >
                      <Text style={[styles.genderButtonText, active && styles.genderButtonTextActive]}>{gioiTinh.toUpperCase()}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {renderPatientInputField({ label: 'Số CCCD', fieldName: 'soCCCD', value: patientContext.soCCCD, placeholder: '012345678901' })}
            {renderPatientInputField({ label: 'Số điện thoại', fieldName: 'soDienThoai', value: patientContext.soDienThoai, placeholder: '0912345678', keyboardType: 'phone-pad' })}
            {renderPatientInputField({ label: 'Địa chỉ phường/xã', fieldName: 'diaChi_phuong', value: patientContext.diaChi_phuong, placeholder: 'Phường/Xã', width: '100%' })}
            {renderPatientInputField({ label: 'Quận/Huyện', fieldName: 'diaChi_huyen', value: patientContext.diaChi_huyen, placeholder: 'Quận/Huyện' })}
            {renderPatientInputField({ label: 'Tỉnh/Thành', fieldName: 'diaChi_tinh', value: patientContext.diaChi_tinh, placeholder: 'Tỉnh/Thành' })}
            {renderPatientInputField({ label: 'Khoa/Phòng', fieldName: 'khoaPhong', value: patientContext.khoaPhong, placeholder: 'Nội Tổng quát' })}
            {renderPatientInputField({ label: 'Bác sĩ chỉ định', fieldName: 'bacSiChiDinh', value: patientContext.bacSiChiDinh, placeholder: 'BS. Nguyễn Văn B' })}
            {renderPatientInputField({ label: 'Lý do khám / tiếp nhận', fieldName: 'lyDoKham', value: patientContext.lyDoKham, placeholder: 'Lý do khám / tiếp nhận' })}
            {renderPatientInputField({ label: 'Tiền sử dị ứng', fieldName: 'tienSuDiUng', value: patientContext.tienSuDiUng, placeholder: 'Penicillin, hải sản...' })}
            {renderPatientInputField({ label: 'Thời gian nhập viện / đợt tiếp nhận lúc', fieldName: 'thoiGianNhapVien', value: patientContext.thoiGianNhapVien, placeholder: 'VD: 2026-04-03 07:00:00', width: '100%' })}
          </View>
            </>
          )}
        </GlassCard>

        <GlassCard
          title="Lịch sử khám / tiếp nhận"
          subtitle="Danh sách các lượt tiếp nhận gần đây theo mã bệnh nhân hoặc CCCD để điều dưỡng đối chiếu nhanh trước khi hoàn tất sàng lọc."
        >
          {patientVisitHistory.length === 0 ? <Text style={styles.infoLine}>Chưa có lịch sử khám từ HIS cho bệnh nhân này.</Text> : null}
          {patientVisitHistory.map((visit, index) => (
            <View key={`${visit.maBN || 'VISIT'}-${visit.thoiGianTiepNhan || index}`} style={styles.historyRow}>
              <View style={styles.historyHead}>
                <Text style={styles.historyTitle}>Lần khám {index + 1}</Text>
                <InfoPill label={displayValue(visit.loaiTiepNhan, 'Chưa phân loại')} tone={index === 0 ? 'info' : 'neutral'} />
              </View>
              <Text style={styles.infoLine}>Thời gian tiếp nhận: {formatDateTime(visit.thoiGianTiepNhan || visit.thoiGianNhapVien)}</Text>
              <Text style={styles.infoLine}>Khoa / Phòng: {displayValue(visit.khoaPhong, '-')}</Text>
              <Text style={styles.infoLine}>Bác sĩ chỉ định: {displayValue(visit.bacSiChiDinh, '-')}</Text>
              <Text style={styles.infoLine}>Lý do khám: {displayValue(visit.lyDoKham, '-')}</Text>
            </View>
          ))}
        </GlassCard>
      </View>
    );
  };
  const renderFlowNode = (node) => {
    const guard = node.pre_requisite_check;
    const guardPassed = !guard || !guard.required || ruleChecks[guard.key];
    const isAction = node.type === 'conditional_action';
    const isBranch = node.type === 'branch_node';
    const alreadyPushed = node.orders ? node.orders.every((order) => pushedOrders.includes(order)) : false;

    return (
      <View key={node.stepId} style={[styles.nodeCard, isBranch && styles.nodeBranchCard]}>
        <View style={styles.nodeHeader}>
          <View style={styles.nodeHeaderMain}>
            <Text style={styles.nodeTitle}>{node.title}</Text>
            <Text style={styles.nodeBody}>{node.description || specialty.summary}</Text>
          </View>
            {isAction ? <InfoPill label={guardPassed ? 'Rule pass' : 'Rule pending'} tone={guardPassed ? 'good' : 'danger'} /> : null}
            {isBranch ? <InfoPill label="Workflow branch" tone="warning" /> : null}
        </View>

        {guard ? (
          <TouchableOpacity style={[styles.guardBox, ruleChecks[guard.key] && styles.guardBoxActive]} onPress={() => toggleRuleCheck(guard.key)}>
            <Text style={[styles.guardText, ruleChecks[guard.key] && styles.guardTextActive]}>{ruleChecks[guard.key] ? '[x]' : '[ ]'} {guard.question}</Text>
          </TouchableOpacity>
        ) : null}

        {node.orders ? (
          <View style={styles.orderList}>
            {node.orders.map((order) => (
              <Text key={order} style={styles.orderItem}>- {order}</Text>
            ))}
          </View>
        ) : null}

        <View style={styles.nodeActions}>
          {node.references?.map((reference) => (
            <TouchableOpacity key={reference.id} style={styles.referenceIconBtn} onPress={() => setSelectedReference(reference)}>
              <Text style={styles.referenceIconText}>[i] {reference.id}</Text>
            </TouchableOpacity>
          ))}
          {isAction ? (
            <TouchableOpacity style={[styles.primaryBtn, !guardPassed && styles.primaryBtnDisabled]} onPress={() => handlePushOrder(node)}>
              <Text style={styles.primaryBtnText}>{alreadyPushed ? 'Order đã được push' : 'Push Order Set'}</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {node.variance ? (
          <Text style={styles.syncText}>Variance sync code: {node.variance.sync_to_emr_code}</Text>
        ) : null}
      </View>
    );
  };

  const renderFlowWorkspace = () => (
    <View style={styles.stack16}>
      <GlassCard title="Bước 3 - Chỉ định cận lâm sàng và dịch vụ" subtitle="Flowchart khuyến cáo cho THA hiển thị thành node thao tác; bác sĩ chọn Order Set và mở popup chi tiết dịch vụ / EBM ngay trong luồng làm việc.">
        <View style={styles.specialtyWrap}>
          {Object.entries(runtimeTemplate.specialties).map(([id, config]) => {
            const active = specialtyId === id;
            return (
              <TouchableOpacity key={id} style={[styles.specialtyChip, active && styles.specialtyChipActive]} onPress={() => setSpecialtyId(id)}>
                <Text style={[styles.specialtyChipText, active && styles.specialtyChipTextActive]}>{config.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.workspaceNote}>{specialty.summary}</Text>
      </GlassCard>

      {renderWorkflowFormSections()}

      <GlassCard title="Flowchart chỉ định và branch logic" subtitle="Mỗi node là một điểm ra quyết định. Nếu điều kiện chưa đạt, hệ thống chặn ngay việc push chỉ định để giữ đúng logic Clinical Pathway.">
        {visibleNodes.map((node) => renderFlowNode(node))}
      </GlassCard>

      <GlassCard title="JSON schema của List mẫu" subtitle="Clinical Pathway THA được load từ schema để Hội đồng chuyên môn có thể chỉnh luồng, Stick Box và Order Set mà không phải viết lại màn hình.">
        <View style={styles.codeBox}>
          <Text style={styles.codeText}>{builderRuntimeNote}</Text>
        </View>
      </GlassCard>
    </View>
  );

  const renderDiagnosisWorkspace = () => (
    <View style={styles.stack16}>
      {renderWorkflowFormSections()}

      <GlassCard title="Bước 2 - ICD10, Stick Box và checklist an toàn" subtitle="Sau khi chọn ICD10, bác sĩ chỉ cần tick Stick Box khám chuyên biệt, điểm kiểm soát JCI và checklist thực thi dành cho BS/ĐD.">
        <View style={styles.progressHero}>
          <View>
            <Text style={styles.progressBig}>{diagnosisStickCount}</Text>
            <Text style={styles.progressSub}>Stick Box chuyên biệt đã chọn</Text>
          </View>
          <InfoPill label={isChecklistComplete ? 'Bước 4 đã mở khóa' : 'Cần hoàn tất JCI'} tone={isChecklistComplete ? 'good' : 'danger'} />
        </View>

        {runtimeTemplate.hardStops.map((item) => (
          <TouchableOpacity key={item.id} style={[styles.checkRow, safetyChecklist[item.id] && styles.checkRowActive]} onPress={() => toggleChecklist(item.id)}>
            <Text style={[styles.checkMark, safetyChecklist[item.id] && styles.checkMarkActive]}>{safetyChecklist[item.id] ? 'â˜’' : 'â˜'}</Text>
            <View style={styles.checkContent}>
              <Text style={styles.checkTitle}>{item.label}</Text>
              <Text style={styles.checkHint}>{item.critical ? 'Hard-stop JCI / không được bỏ qua.' : 'Checklist thông thường.'}</Text>
            </View>
          </TouchableOpacity>
        ))}

        <TouchableOpacity style={[styles.primaryBtn, !isChecklistComplete && styles.primaryBtnDisabled]} onPress={advanceToOutput}>
          <Text style={styles.primaryBtnText}>Chuyển sang Bước 4</Text>
        </TouchableOpacity>
      </GlassCard>
    </View>
  );

  const renderOutputWorkspace = () => (
    <View style={styles.stack16}>
      {renderWorkflowFormSections()}

      <GlassCard title="Bước 4 - Tổng hợp hồ sơ PDF và Patient Output" subtitle="Khi bác sĩ nhấn hoàn tất Pathway, hệ thống biên dịch toàn bộ Stick Box, chỉ định và hướng dẫn sau khám thành hồ sơ PDF và bản in dành cho bệnh nhân.">
        <View style={styles.columns2}>
          <View style={styles.infoGroup}>
            <Text style={styles.sectionLabel}>Hồ sơ bàn giao</Text>
            <Text style={styles.infoLine}>Tự động gom dữ liệu khám, Order Set, red flag, lịch tái khám và lời khuyên thành một hồ sơ PDF liền mạch.</Text>
          </View>
          <View style={styles.infoGroup}>
            <Text style={styles.sectionLabel}>Patient Output</Text>
            <Text style={styles.infoLine}>Sinh bản in đẹp, dễ hiểu về thuốc, cảnh báo cấp cứu, HBPM và lịch hẹn cho người bệnh.</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={[styles.secondaryBtn, printingOutput && styles.btnDisabled]} onPress={() => handleGenerateOutput({ print: false })} disabled={printingOutput}>
            <Text style={styles.secondaryBtnText}>Sinh hồ sơ HTML</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.primaryBtn, printingOutput && styles.primaryBtnDisabled]} onPress={() => handleGenerateOutput({ print: true })} disabled={printingOutput}>
            <Text style={styles.primaryBtnText}>{printingOutput ? 'Đang in...' : 'Hoàn tất Pathway & In PDF'}</Text>
          </TouchableOpacity>
        </View>

        {lastOutputMeta ? (
          <View style={styles.referenceList}>
            <Text style={styles.infoLine}>Hồ sơ gần nhất: {lastOutputMeta.channel} | {lastOutputMeta.createdAt}</Text>
            <Text style={styles.infoLine}>Mã BN: {lastOutputMeta.maBN}</Text>
          </View>
        ) : null}
      </GlassCard>

      <GlassCard title="Patient Output Generator" subtitle="Auto-generate kế hoạch chăm sóc cho HTML/PDF/Zalo/App người bệnh từ dữ liệu Pathway THA đã hoàn tất.">
        <View style={styles.outputChannels}>
          {runtimeTemplate.outputChannels.map((channel) => (
            <InfoPill key={channel} label={channel} tone="info" />
          ))}
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => setOutputView('SUMMARY')}>
            <Text style={styles.secondaryBtnText}>Tổng quan output</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => setOutputView('PREVIEW')}>
            <Text style={styles.secondaryBtnText}>Mở màn preview</Text>
          </TouchableOpacity>
        </View>

        {outputView === 'PREVIEW' ? (
          <CpPatientOutputPreview
            patient={patientContext}
            specialtyLabel={specialty.label}
            summary={patientSummary}
            labs={labMetrics}
            outputMeta={lastOutputMeta}
            varianceTag={varianceInsight.tag}
          />
        ) : (
          <>
            <Text style={styles.sectionLabel}>Mục tiêu điều trị</Text>
            {patientSummary.mucTieu.map((item) => <Text key={item} style={styles.infoLine}>- {item}</Text>)}

            <Text style={styles.sectionLabel}>Can thiệp / Order set</Text>
            {patientSummary.thuoc.map((item) => <Text key={item} style={styles.infoLine}>- {item}</Text>)}

            <Text style={styles.sectionLabel}>Kế hoạch chăm sóc / điều phối</Text>
            <Text style={styles.infoLine}>{patientSummary.dinhDuong}</Text>

            <Text style={styles.sectionLabel}>Cảnh báo đỏ</Text>
            {patientSummary.canhBao.map((item) => <Text key={item} style={styles.redFlagLine}>- {item}</Text>)}

            <Text style={styles.sectionLabel}>Lời khuyên chuyên gia</Text>
            <Text style={styles.infoLine}>{patientSummary.loiKhuyen}</Text>

            <Text style={styles.sectionLabel}>Lịch tái khám</Text>
            <Text style={styles.infoLine}>{patientSummary.taiKham}</Text>

            <View style={styles.emergencyBox}>
              <Text style={styles.emergencyTitle}>Emergency Box</Text>
              <Text style={styles.emergencyText}>{patientSummary.emergencyBox}</Text>
            </View>

            {lastOutputHtml ? (
              <View style={styles.codeBox}>
                <Text style={styles.codeText}>{lastOutputHtml.slice(0, 1200)}</Text>
              </View>
            ) : null}
          </>
        )}
      </GlassCard>
    </View>
  );

  const renderQualityWorkspace = () => (
    <View style={styles.stack16}>
      {renderWorkflowFormSections()}

      <GlassCard title="Bước 5 - Quản lý chất lượng và variance" subtitle="Dữ liệu từ từng ca THA được gom về lớp chất lượng để ghi nhận variance, KPI, audit và đồng bộ dashboard quản trị.">
        <View style={styles.columns2}>
          <View style={styles.infoGroup}>
            <Text style={styles.sectionLabel}>Variance bắt buộc</Text>
            <Text style={styles.infoLine}>Nếu thuốc hoặc dịch vụ lệch khỏi List mẫu ở Bước 3, bác sĩ phải ghi nhận lý do bằng text hoặc voice draft.</Text>
            <TouchableOpacity style={styles.secondaryBtn} onPress={useVoiceDraft}>
              <Text style={styles.secondaryBtnText}>{voiceDraftUsed ? 'Đã nạp voice draft' : 'Nạp voice draft mẫu'}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.infoGroup}>
            <Text style={styles.sectionLabel}>AI entity extraction</Text>
            <InfoPill label={varianceInsight.tag} tone={varianceInsight.tone} />
            <Text style={styles.infoLine}>{varianceInsight.reason}</Text>
            <Text style={styles.syncText}>Mã variance EMR: {varianceCode}</Text>
          </View>
        </View>

        <TextInput
          style={styles.textArea}
          multiline
          value={varianceReason}
          onChangeText={setVarianceReason}
          placeholder="Nhập lý do sai lệch workflow..."
          placeholderTextColor="#9ca3af"
        />

        <View style={styles.actionRow}>
          <TouchableOpacity style={[styles.secondaryBtn, savingVariance && styles.btnDisabled]} onPress={handleSaveVariance} disabled={savingVariance}>
            <Text style={styles.secondaryBtnText}>{savingVariance ? 'Đang lưu variance...' : 'Đồng bộ variance'}</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      <GlassCard title="KPI theo dõi của ca THA" subtitle="Mô phỏng lớp dashboard quản lý chất lượng cho từng Clinical Pathway trước khi đẩy dữ liệu lên hệ thống tổng hợp toàn viện.">
        <StatusRow label="Đạt mục tiêu huyết áp" value={workflowFormState.targetAchievement || 'Chưa đánh giá'} tone={workflowFormState.targetAchievement === 'AT_TARGET' ? 'good' : 'warning'} />
        <StatusRow label="Stick Box đã tick" value={`${diagnosisStickCount} mục`} tone={diagnosisStickCount > 0 ? 'good' : 'warning'} />
        <StatusRow label="Order Set đã chỉ định" value={`${pushedOrders.length} mục`} tone={pushedOrders.length > 0 ? 'good' : 'warning'} />
        <StatusRow label="Hồ sơ PDF" value={outputReady ? 'Đã biên dịch' : 'Chưa biên dịch'} tone={outputReady ? 'good' : 'warning'} />
        <StatusRow label="Lịch tái khám" value={patientSummary.taiKham || '-'} tone="info" />
      </GlassCard>

      <GlassCard title="EBM và chi tiết dịch vụ" subtitle="Chạm [i] ở Bước 3 để mở popup hướng dẫn chuẩn bị dịch vụ hoặc tài liệu EBM mà không làm gián đoạn luồng làm việc.">
        <View style={styles.referenceList}>
          <Text style={styles.infoLine}>Reference đang mở: {selectedReference ? selectedReference.text : 'Chưa chọn tài liệu nào.'}</Text>
          <Text style={styles.infoLine}>Link: {selectedReference ? selectedReference.link : 'Đang chờ thao tác [i].'}</Text>
        </View>
      </GlassCard>

      <GlassCard title="AI + Integration + OTA" subtitle="Lớp kỹ thuật phục vụ quản lý chất lượng: variance, sync EMR/HIS, audit trail và cập nhật template từ hội đồng chuyên môn.">
        <StatusRow label="HIS bidirectional sync" value={hisSource} tone={hisSource === 'HIS' ? 'good' : 'warning'} />
        <StatusRow label="Lab sync" value={labSource} tone={labSource === 'HIS_CACHE' || labSource === 'HIS_LIVE_FEED' ? 'good' : 'warning'} />
        <StatusRow label="Template CMS" value={templateSource} tone={templateSource === 'CMS' ? 'good' : 'warning'} />
        <StatusRow label="Variance sync vào EMR" value={varianceCode} tone="warning" />
        <StatusRow label="Assistive AI" value={varianceInsight.tag} tone={varianceInsight.tone} />
        <StatusRow label="OTA / EAS Update" value={`Version ${runtimeTemplate.version} | Channel ${runtimeTemplate.otaChannel}`} tone="info" />
      </GlassCard>

      <GlassCard title="Nhật ký đồng bộ và audit" subtitle="Lưu vết các lần sync HIS, push order set, sinh PDF, variance và dữ liệu audit của Clinical Pathway THA.">
        {auditItems.length === 0 ? <Text style={styles.infoLine}>Chưa có nhật ký.</Text> : null}
        {auditItems.map((item) => (
          <View key={item.id} style={styles.auditRow}>
            <Text style={styles.auditHead}>{item.loai || 'AUDIT'} - {item.source || item.refId || ''}</Text>
            <Text style={styles.auditBody}>{item.createdAt || '-'}</Text>
          </View>
        ))}
      </GlassCard>
    </View>
  );

  const renderWorkspaceBody = () => {
    if (workspaceId === 'TIEP_NHAN') return renderAssessWorkspace();
    if (workspaceId === 'CHAN_DOAN') return renderDiagnosisWorkspace();
    if (workspaceId === 'CHI_DINH') return renderFlowWorkspace();
    if (workspaceId === 'PDF') return renderOutputWorkspace();
    return renderQualityWorkspace();
  };

  return (
    <View style={styles.container}>
      <View style={styles.bgOrbTop} />
      <View style={styles.bgOrbBottom} />

      <View style={styles.header}>
        <View style={styles.headerMain}>
          <Text style={styles.headerTitle}>Clinical Pathway 5 Bước Chuẩn Hóa</Text>
          <Text style={styles.headerSubtitle}>Pathway Tăng huyết áp được tối ưu lại theo luồng HIS → ICD10 → Order Set → PDF → Dashboard chất lượng.</Text>
        </View>
        <InfoPill label={`${runtimeTemplate.workflowCode || 'CPW'} ${runtimeTemplate.version}`} tone="info" />
      </View>

      <View style={styles.workspaceRail}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {WORKSPACES.map((workspace) => {
            const disabled = (workspace.id === 'PDF' && !isChecklistComplete) || (workspace.id === 'QLCL' && !outputReady);
            return (
              <WorkspaceChip
                key={workspace.id}
                workspace={workspace}
                active={workspace.id === workspaceId}
                disabled={disabled}
                onPress={() => handleWorkspaceChange(workspace.id)}
              />
            );
          })}
        </ScrollView>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
        {blockedMessage ? (
          <View style={styles.blockerBox}>
            <Text style={styles.blockerTitle}>Workflow blocker</Text>
            <Text style={styles.blockerText}>{blockedMessage}</Text>
          </View>
        ) : null}

        {renderWorkspaceBody()}
      </ScrollView>

      {selectedReference ? (
        <View style={styles.sheetWrap}>
          <View style={styles.sheetCard}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Chi tiết dịch vụ / EBM</Text>
              <TouchableOpacity onPress={() => setSelectedReference(null)}>
                <Text style={styles.sheetClose}>Đóng</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.sheetBody}>{selectedReference.text}</Text>
            <Text style={styles.sheetLink}>{selectedReference.link}</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    position: 'relative',
  },
  bgOrbTop: {
    position: 'absolute',
    top: -80,
    right: -30,
    width: 240,
    height: 240,
    borderRadius: 999,
    backgroundColor: 'rgba(214, 51, 132, 0.14)',
  },
  bgOrbBottom: {
    position: 'absolute',
    bottom: -50,
    left: -30,
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: 'rgba(157, 23, 77, 0.10)',
  },
  header: {
    paddingHorizontal: CP.padLg,
    paddingVertical: CP.padSm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceSoft,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.glassLine,
  },
  headerMain: { flex: 1, paddingRight: CP.padMd },
  headerTitle: {
    fontFamily: TITLE_FONT,
    fontSize: CP.hdrTitle,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  headerSubtitle: {
    marginTop: 2,
    fontFamily: BODY_FONT,
    fontSize: 10,
    color: COLORS.textMuted,
  },
  workspaceRail: {
    paddingVertical: CP.padXs,
    backgroundColor: 'rgba(255,255,255,0.45)',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.glassLine,
  },
  workspaceChip: {
    width: CP.chipW,
    marginLeft: CP.padMd,
    borderRadius: CP.radMd,
    paddingHorizontal: CP.padMd,
    paddingVertical: CP.padSm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  workspaceChipActive: {
    backgroundColor: '#fff7fb',
    borderColor: COLORS.primary,
  },
  workspaceChipDisabled: { opacity: 0.58 },
  workspaceChipIcon: { textAlign: 'center', fontSize: 15 },
  workspaceChipShort: {
    marginTop: 2,
    textAlign: 'center',
    fontFamily: TITLE_FONT,
    fontSize: 10,
    color: COLORS.textMuted,
  },
  workspaceChipShortActive: { color: COLORS.primaryDark },
  workspaceChipTitle: {
    marginTop: 1,
    textAlign: 'center',
    fontFamily: TITLE_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.text,
  },
  workspaceChipTitleActive: { color: COLORS.primaryDark },
  workspaceChipRange: {
    marginTop: 2,
    textAlign: 'center',
    fontFamily: BODY_FONT,
    fontSize: 9,
    color: COLORS.textMuted,
  },
  content: { flex: 1 },
  contentInner: { padding: CP.padMd, paddingBottom: 16 },
  card: {
    borderRadius: CP.radLg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    padding: CP.padLg,
    marginBottom: CP.gapLg,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: CP.padSm,
    gap: CP.gapSm,
  },
  cardHeaderMain: { flex: 1 },
  cardHeaderActionStack: {
    alignItems: 'flex-end',
    gap: CP.gapSm,
  },
  cardTitle: {
    fontFamily: TITLE_FONT,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  cardSubtitle: {
    marginTop: 2,
    fontFamily: BODY_FONT,
    fontSize: 10,
    color: COLORS.textMuted,
    lineHeight: 14,
  },
  pill: {
    paddingHorizontal: CP.padMd,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  pillText: {
    fontFamily: BODY_FONT,
    fontSize: 9,
    fontWeight: '700',
  },
  mappingWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CP.gapSm,
  },
  mappingItem: {
    width: '48%',
    borderRadius: CP.radSm,
    padding: CP.padMd,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  mappingId: {
    fontFamily: TITLE_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  mappingName: {
    marginTop: CP.padXs,
    fontFamily: BODY_FONT,
    fontSize: 10,
    color: COLORS.text,
    lineHeight: 14,
  },
  blockerBox: {
    borderRadius: CP.radMd,
    borderWidth: 1,
    borderColor: '#fda4af',
    backgroundColor: 'rgba(255,255,255,0.95)',
    padding: CP.padMd,
    marginBottom: CP.gapLg,
  },
  blockerTitle: {
    fontFamily: TITLE_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.danger,
  },
  blockerText: {
    marginTop: CP.padXs,
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.primaryDark,
    lineHeight: 16,
  },
  stack16: { gap: CP.padXs },
  architectureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CP.gapMd,
  },
  architectureCell: {
    width: '48%',
    borderRadius: CP.radMd,
    padding: CP.padMd,
    backgroundColor: '#fff7fb',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  architectureText: {
    marginTop: CP.padSm,
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.text,
    lineHeight: 16,
  },
  headerMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CP.gapMd,
  },
  metricBox: {
    width: '48%',
    borderRadius: CP.radMd,
    padding: CP.padMd,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metricLabel: {
    fontFamily: BODY_FONT,
    fontSize: 9,
    color: COLORS.textMuted,
  },
  metricValue: {
    marginTop: 2,
    fontFamily: TITLE_FONT,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  columns2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CP.gapMd,
  },
  infoGroup: {
    width: '48%',
    borderRadius: CP.radMd,
    padding: CP.padMd,
    backgroundColor: '#fff7fb',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionLabel: {
    marginTop: CP.padSm,
    marginBottom: CP.padXs,
    fontFamily: TITLE_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  infoLine: {
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.text,
    lineHeight: 16,
    marginBottom: CP.padXs,
  },
  patientFormGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: CP.gapMd,
    marginTop: CP.padMd,
  },
  collapseToggleButton: {
    minHeight: CP.btnMin,
    borderRadius: 999,
    paddingHorizontal: CP.padMd,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primaryDark,
  },
  collapseToggleButtonText: {
    fontFamily: TITLE_FONT,
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  patientSummaryBar: {
    borderRadius: CP.radSm,
    borderWidth: 1,
    borderColor: '#fbcfe8',
    backgroundColor: '#fff7fb',
    paddingHorizontal: CP.padMd,
    paddingVertical: CP.padSm,
  },
  patientSummaryText: {
    fontFamily: BODY_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: '#000000',
    lineHeight: 16,
  },
  patientSummaryHint: {
    marginTop: CP.padMd,
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
  quickReceptionBox: {
    borderRadius: CP.radMd,
    borderWidth: 1,
    borderColor: '#93c5fd',
    backgroundColor: '#eff6ff',
    padding: CP.padMd,
  },
  receptionActionRow: {
    flexDirection: 'row',
    gap: CP.padMd,
    marginTop: CP.padMd,
  },
  syncHisButton: {
    flex: 1,
    minHeight: CP.btnMin + 2,
    borderRadius: CP.radSm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1d4ed8',
    paddingHorizontal: CP.padMd,
  },
  qrImportButton: {
    flex: 1,
    minHeight: CP.btnMin + 2,
    borderRadius: CP.radSm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0f766e',
    paddingHorizontal: CP.padMd,
  },
  syncHisButtonText: {
    fontFamily: TITLE_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  patientFieldWrap: {
    gap: CP.padXs,
  },
  patientFieldLabel: {
    fontFamily: BODY_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: '#000000',
  },
  patientFieldInput: {
    minHeight: CP.inMin + 4,
    borderRadius: CP.radSm,
    borderWidth: 1,
    borderColor: '#dbe4f3',
    backgroundColor: '#f8fafc',
    paddingHorizontal: CP.padMd,
    paddingVertical: CP.inPadV + 1,
    fontFamily: BODY_FONT,
    fontSize: CP.inFs,
    color: '#000000',
  },
  patientFieldTextArea: {
    minHeight: CP.taSm,
    textAlignVertical: 'top',
  },
  choiceButtonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CP.padMd,
  },
  choiceButton: {
    flexGrow: 1,
    borderWidth: 1,
    borderColor: '#dbe4f3',
    borderRadius: CP.radSm,
    backgroundColor: '#f8fafc',
    paddingVertical: CP.padSm,
    paddingHorizontal: CP.padMd,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: CP.choiceMin,
  },
  choiceButtonActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  choiceButtonGood: {
    borderColor: '#16a34a',
    backgroundColor: '#dcfce7',
  },
  choiceButtonWarning: {
    borderColor: '#f59e0b',
    backgroundColor: '#fef3c7',
  },
  choiceButtonDanger: {
    borderColor: '#dc2626',
    backgroundColor: '#fee2e2',
  },
  choiceButtonText: {
    fontFamily: BODY_FONT,
    fontSize: CP.inFs,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
  },
  choiceButtonTextActive: {
    color: '#000000',
  },
  genderButton: {
    flex: 1,
    minHeight: CP.choiceMin,
    borderRadius: CP.radSm,
    borderWidth: 1,
    borderColor: '#dbe4f3',
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  genderButtonActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  genderButtonText: {
    fontFamily: TITLE_FONT,
    fontSize: CP.inFs,
    fontWeight: '800',
    color: '#000000',
  },
  genderButtonTextActive: {
    color: '#FFFFFF',
  },
  readonlyValueBox: {
    minHeight: CP.inMin + 4,
    borderRadius: CP.radSm,
    borderWidth: 1,
    borderColor: '#dbe4f3',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: CP.padMd,
    justifyContent: 'center',
  },
  readonlyValueText: {
    fontFamily: BODY_FONT,
    fontSize: CP.inFs,
    fontWeight: '700',
    color: '#000000',
  },
  historyRow: {
    borderRadius: CP.radMd,
    padding: CP.padMd,
    backgroundColor: '#fff7fb',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: CP.padMd,
  },
  historyHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: CP.padMd,
    marginBottom: CP.padMd,
  },
  historyTitle: {
    fontFamily: TITLE_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  formTemplateCard: {
    borderRadius: CP.radLg,
    padding: CP.padLg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.glassLine,
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  formTemplateHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: CP.padMd,
    marginBottom: CP.padMd,
  },
  formTemplateHeadMain: {
    flex: 1,
  },
  formTemplateBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: CP.padMd,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: '#fbcfe8',
    marginBottom: CP.padMd,
  },
  formTemplateBadgeText: {
    fontFamily: TITLE_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  formTemplateScopeTitle: {
    marginTop: CP.padXs,
    fontFamily: BODY_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: '#000000',
    lineHeight: 16,
  },
  workflowFieldGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: CP.padMd,
  },
  formSectionCard: {
    borderRadius: CP.radMd,
    padding: CP.padMd,
    backgroundColor: '#fff7fb',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: CP.padMd,
  },
  formSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: CP.padMd,
    marginBottom: CP.padMd,
  },
  formSectionMain: { flex: 1 },
  formSectionTitle: {
    fontFamily: TITLE_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  formSectionDescription: {
    marginTop: CP.padSm,
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: '#000000',
    lineHeight: 16,
  },
  formField: {
    gap: CP.padSm,
    marginTop: 0,
  },
  formLabel: {
    fontFamily: TITLE_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: '#000000',
  },
  formInput: {
    minHeight: CP.inMin + 6,
    borderRadius: CP.radSm,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    paddingHorizontal: CP.padMd,
    paddingVertical: CP.inPadV + 2,
    fontFamily: BODY_FONT,
    fontSize: CP.inFs,
    color: '#000000',
    fontWeight: '700',
  },
  formTextArea: {
    minHeight: CP.taMd,
    borderRadius: CP.radSm,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    paddingHorizontal: CP.padMd,
    paddingVertical: CP.inPadV + 2,
    textAlignVertical: 'top',
    fontFamily: BODY_FONT,
    fontSize: CP.inFs,
    color: '#000000',
    fontWeight: '600',
  },
  booleanBtn: {
    minHeight: CP.btnMin + 6,
    borderRadius: CP.radSm,
    borderWidth: 1,
    borderColor: '#fbcfe8',
    backgroundColor: '#fff7fb',
    paddingHorizontal: CP.padMd,
    paddingVertical: CP.padSm,
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: CP.padMd,
  },
  booleanBtnActive: {
    borderColor: '#86efac',
    backgroundColor: '#f0fdf4',
  },
  booleanSwitch: {
    width: 38,
    height: 21,
    borderRadius: 999,
    backgroundColor: '#e5e7eb',
    padding: 2,
    justifyContent: 'center',
  },
  booleanSwitchActive: {
    backgroundColor: '#22c55e',
    alignItems: 'flex-end',
  },
  booleanSwitchDot: {
    width: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: '#ffffff',
  },
  booleanSwitchDotActive: {
    backgroundColor: '#ffffff',
  },
  booleanBtnText: {
    flex: 1,
    textAlign: 'right',
    fontFamily: TITLE_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: '#000000',
  },
  booleanBtnTextActive: {
    color: '#047857',
  },
  formOptionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CP.gapMd,
  },
  formOptionCard: {
    flexGrow: 1,
    flexBasis: 180,
    minHeight: 38,
    borderRadius: CP.radMd,
    borderWidth: 1,
    borderColor: '#fbcfe8',
    backgroundColor: '#ffffff',
    paddingHorizontal: CP.padMd,
    paddingVertical: CP.padSm,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: CP.padMd,
  },
  formOptionCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#fdf2f8',
    shadowColor: '#db2777',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  formOptionBullet: {
    width: 19,
    height: 19,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#fbcfe8',
    backgroundColor: '#fff7fb',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  formOptionBulletActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  formOptionBulletText: {
    fontFamily: TITLE_FONT,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  formOptionBulletTextActive: {
    color: '#ffffff',
  },
  formOptionCheckbox: {
    width: 17,
    height: 17,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#f472b6',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  formOptionCheckboxActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  formOptionCheckboxText: {
    fontFamily: TITLE_FONT,
    fontSize: 10,
    fontWeight: '800',
    color: 'transparent',
  },
  formOptionCheckboxTextActive: {
    color: '#ffffff',
  },
  formOptionText: {
    flex: 1,
    fontFamily: BODY_FONT,
    fontSize: CP.inFs,
    fontWeight: '700',
    color: '#000000',
    lineHeight: 15,
  },
  formOptionTextActive: {
    color: '#000000',
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CP.padMd,
  },
  btnDisabled: { opacity: 0.45 },
  labRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: CP.padMd,
    borderRadius: CP.radMd,
    padding: CP.padMd,
    marginBottom: CP.padMd,
    backgroundColor: '#fff7fb',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  labMain: { flex: 1 },
  labTitle: {
    fontFamily: TITLE_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.text,
  },
  labHint: {
    marginTop: 2,
    fontFamily: BODY_FONT,
    fontSize: 10,
    color: COLORS.textMuted,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CP.padMd,
  },
  toggleChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: CP.padMd,
    paddingVertical: CP.padSm,
    backgroundColor: '#ffffff',
  },
  toggleChipActive: {
    backgroundColor: COLORS.primaryDark,
    borderColor: COLORS.primaryDark,
  },
  toggleChipText: {
    fontFamily: BODY_FONT,
    fontSize: 10,
    color: COLORS.text,
    fontWeight: '700',
  },
  toggleChipTextActive: { color: '#ffffff' },
  unlockedWrap: { marginTop: CP.padMd, gap: CP.padMd },
  journeyWrap: {
    marginTop: CP.padMd,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CP.gapMd,
  },
  journeyCard: {
    width: '48%',
    borderRadius: CP.radMd,
    padding: CP.padMd,
    backgroundColor: '#fff7fb',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  journeyCardActive: {
    backgroundColor: '#eff6ff',
    borderColor: '#93c5fd',
  },
  journeyHint: {
    marginTop: CP.padMd,
    fontFamily: BODY_FONT,
    fontSize: 10,
    color: COLORS.text,
    lineHeight: 15,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: CP.padMd,
    borderRadius: CP.radSm,
    paddingVertical: CP.padSm,
  },
  statusLabel: {
    flex: 1,
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.text,
  },
  specialtyWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CP.padMd,
  },
  specialtyChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: CP.padMd,
    paddingVertical: CP.padSm,
    backgroundColor: '#ffffff',
  },
  specialtyChipActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  specialtyChipText: {
    fontFamily: TITLE_FONT,
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '700',
  },
  specialtyChipTextActive: { color: COLORS.primaryDark },
  workspaceNote: {
    marginTop: CP.padMd,
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.text,
    lineHeight: 16,
  },
  nodeCard: {
    borderRadius: CP.radMd,
    padding: CP.padMd,
    backgroundColor: '#fff7fb',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: CP.padMd,
  },
  nodeBranchCard: { backgroundColor: '#fffafc' },
  nodeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: CP.padMd,
  },
  nodeHeaderMain: { flex: 1 },
  nodeTitle: {
    fontFamily: TITLE_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  nodeBody: {
    marginTop: CP.padXs,
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.text,
    lineHeight: 16,
  },
  guardBox: {
    marginTop: CP.padMd,
    borderRadius: CP.radSm,
    borderWidth: 1,
    borderColor: '#fbcfe8',
    backgroundColor: '#ffffff',
    padding: CP.padMd,
  },
  guardBoxActive: {
    borderColor: '#86efac',
    backgroundColor: '#f0fdf4',
  },
  guardText: {
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.text,
    fontWeight: '700',
  },
  guardTextActive: { color: COLORS.success },
  orderList: { marginTop: CP.padMd },
  orderItem: {
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.text,
    marginBottom: CP.padXs,
  },
  nodeActions: {
    marginTop: CP.padMd,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CP.padMd,
    alignItems: 'center',
  },
  referenceIconBtn: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: CP.padMd,
    paddingVertical: CP.padSm,
    backgroundColor: '#ffffff',
  },
  referenceIconText: {
    fontFamily: BODY_FONT,
    fontSize: 10,
    color: COLORS.info,
    fontWeight: '700',
  },
  primaryBtn: {
    borderRadius: 999,
    backgroundColor: COLORS.primary,
    paddingHorizontal: CP.padLg,
    paddingVertical: CP.padSm,
  },
  primaryBtnDisabled: { opacity: 0.45 },
  primaryBtnText: {
    fontFamily: TITLE_FONT,
    fontSize: 11,
    color: '#ffffff',
    fontWeight: '800',
  },
  secondaryBtn: {
    borderRadius: 999,
    paddingHorizontal: CP.padMd,
    paddingVertical: CP.padSm,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: '#ffffff',
    alignSelf: 'flex-start',
  },
  secondaryBtnText: {
    fontFamily: TITLE_FONT,
    fontSize: 10,
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  syncText: {
    marginTop: CP.padMd,
    fontFamily: BODY_FONT,
    fontSize: 10,
    color: COLORS.textMuted,
  },
  codeBox: {
    borderRadius: CP.radMd,
    backgroundColor: '#1f2937',
    padding: CP.padMd,
    marginTop: CP.padMd,
  },
  codeText: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    color: '#f9fafb',
    lineHeight: 15,
  },
  progressHero: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: CP.padMd,
    borderRadius: CP.radMd,
    backgroundColor: COLORS.primaryLight,
    marginBottom: CP.padMd,
  },
  progressBig: {
    fontFamily: TITLE_FONT,
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  progressSub: {
    fontFamily: BODY_FONT,
    fontSize: 10,
    color: COLORS.textMuted,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: CP.padMd,
    borderRadius: CP.radMd,
    padding: CP.padMd,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#ffffff',
    marginBottom: CP.padMd,
  },
  checkRowActive: {
    backgroundColor: '#f0fdf4',
    borderColor: '#86efac',
  },
  checkMark: {
    fontSize: 15,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  checkMarkActive: { color: COLORS.success },
  checkContent: { flex: 1 },
  checkTitle: {
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.text,
    fontWeight: '700',
    lineHeight: 16,
  },
  checkHint: {
    marginTop: 2,
    fontFamily: BODY_FONT,
    fontSize: 10,
    color: COLORS.textMuted,
  },
  textArea: {
    minHeight: CP.taMd,
    marginTop: CP.padMd,
    borderRadius: CP.radMd,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#ffffff',
    paddingHorizontal: CP.padMd,
    paddingVertical: CP.padMd,
    textAlignVertical: 'top',
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.text,
  },
  referenceList: {
    borderRadius: CP.radMd,
    backgroundColor: '#fff7fb',
    padding: CP.padMd,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: CP.padMd,
  },
  outputChannels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CP.padMd,
    marginBottom: CP.padMd,
  },
  redFlagLine: {
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.primaryDark,
    fontWeight: '700',
    marginBottom: CP.padXs,
  },
  emergencyBox: {
    marginTop: CP.padMd,
    borderRadius: CP.radMd,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: '#fda4af',
    padding: CP.padMd,
  },
  emergencyTitle: {
    fontFamily: TITLE_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.danger,
  },
  emergencyText: {
    marginTop: CP.padSm,
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.primaryDark,
    lineHeight: 16,
  },
  auditRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: CP.padMd,
    marginTop: CP.padMd,
  },
  auditHead: {
    fontFamily: TITLE_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  auditBody: {
    marginTop: 2,
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  sheetWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: CP.padMd,
    backgroundColor: 'rgba(31, 41, 55, 0.18)',
  },
  sheetCard: {
    borderTopLeftRadius: CP.radLg + 6,
    borderTopRightRadius: CP.radLg + 6,
    borderBottomLeftRadius: CP.radMd,
    borderBottomRightRadius: CP.radMd,
    padding: CP.padLg + 2,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sheetTitle: {
    fontFamily: TITLE_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  sheetClose: {
    fontFamily: TITLE_FONT,
    fontSize: 11,
    color: COLORS.info,
    fontWeight: '800',
  },
  sheetBody: {
    marginTop: CP.padMd,
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.text,
    lineHeight: 16,
  },
  sheetLink: {
    marginTop: CP.padSm,
    fontFamily: BODY_FONT,
    fontSize: 10,
    color: COLORS.info,
  },
});
