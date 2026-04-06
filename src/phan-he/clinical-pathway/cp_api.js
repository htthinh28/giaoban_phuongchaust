import { layDanhMuc, luuDuLieu } from '../../api/truy-van-du-lieu';
import { layLichSuTiepNhanHIS, layThongTinTiepNhanHIS } from '../cdss-dinh-duong/dd_api';
import { chuanHoaDuLieuTextUnicodeRuntime, normalizeWorkflowTemplate } from './cp_template';

export const CPW_COLLECTIONS = {
  CMS_TEMPLATES: 'cpw_cms_templates',
  HIS_LAB_FEED: 'cpw_his_lab_feed',
  ORDER_SET_PUSHES: 'cpw_order_set_pushes',
  VARIANCE_LOGS: 'cpw_variance_logs',
  PATIENT_OUTPUTS: 'cpw_patient_outputs',
  SYNC_AUDIT: 'cpw_sync_audit',
};

function isObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

function gopSau(base, override) {
  if (Array.isArray(base) && Array.isArray(override)) return override;
  if (!isObject(base) || !isObject(override)) return override ?? base;

  const result = { ...base };
  Object.keys(override).forEach((key) => {
    result[key] = gopSau(base?.[key], override[key]);
  });
  return result;
}

function sortNewest(list = [], timeKey = 'createdAt') {
  return [...list].sort((left, right) => new Date(right?.[timeKey] || 0) - new Date(left?.[timeKey] || 0));
}

export async function cpLayTemplateCMS({ templateId = '', fallbackTemplate = null } = {}) {
  const allTemplates = await layDanhMuc(CPW_COLLECTIONS.CMS_TEMPLATES);
  const candidates = sortNewest(
    (allTemplates || []).filter((item) => {
      if (!item) return false;
      if (item.active === false) return false;
      if (!templateId) return true;
      return item.templateId === templateId || item.pathwayId === templateId || item.workflowId === templateId || item.id === templateId;
    }),
    'publishedAt',
  );

  const latest = candidates[0];
  if (!latest?.template) {
    return {
      source: 'LOCAL_TEMPLATE',
      template: fallbackTemplate,
      meta: null,
    };
  }

  return {
    source: 'CMS',
    template: normalizeWorkflowTemplate(gopSau(fallbackTemplate || {}, latest.template), fallbackTemplate || {}),
    meta: {
      id: latest.id,
      templateId: latest.templateId || latest.pathwayId || latest.workflowId || templateId,
      version: latest.version || latest.template?.version || fallbackTemplate?.version,
      publishedAt: latest.publishedAt || latest.createdAt || '',
      publishedBy: latest.publishedBy || 'CMS',
    },
  };
}

export async function cpDongBoBenhNhanHIS({ maBN = '', soCCCD = '', fallback = {} } = {}) {
  try {
    const duLieu = await layThongTinTiepNhanHIS({ maBN, soCCCD });
    const merged = chuanHoaDuLieuTextUnicodeRuntime({
      ...fallback,
      ...(duLieu || {}),
      tenBN: (duLieu?.tenBN || fallback.tenBN || '').toUpperCase(),
    });

    await luuDuLieu(CPW_COLLECTIONS.SYNC_AUDIT, {
      loai: 'HIS_PATIENT_SYNC',
      source: duLieu ? 'HIS' : 'FALLBACK',
      maBN: merged.maBN || maBN,
      soCCCD: merged.soCCCD || soCCCD,
      payload: merged,
      createdAt: new Date().toISOString(),
    });

    return {
      source: duLieu ? 'HIS' : 'FALLBACK',
      data: merged,
    };
  } catch (error) {
    return {
      source: 'FALLBACK',
      data: fallback,
      error: error?.message || 'Không thể đồng bộ HIS.',
    };
  }
}

export async function cpLayLichSuTiepNhanHIS({ maBN = '', soCCCD = '' } = {}) {
  try {
    const visits = await layLichSuTiepNhanHIS({ maBN, soCCCD, limit: 8 });

    await luuDuLieu(CPW_COLLECTIONS.SYNC_AUDIT, {
      loai: 'HIS_VISIT_HISTORY_SYNC',
      source: visits.length > 0 ? 'HIS' : 'FALLBACK',
      maBN,
      soCCCD,
      visitCount: visits.length,
      createdAt: new Date().toISOString(),
    });

    return {
      source: visits.length > 0 ? 'HIS' : 'FALLBACK',
      visits,
    };
  } catch (error) {
    return {
      source: 'FALLBACK',
      visits: [],
      error: error?.message || 'Không thể lấy lịch sử tiếp nhận từ HIS.',
    };
  }
}

export async function cpLayChiSoCanLamSang({ patient = {}, templateLabs = [] } = {}) {
  const labFeeds = await layDanhMuc(CPW_COLLECTIONS.HIS_LAB_FEED);
  const liveFeed = sortNewest(
    (labFeeds || []).filter((item) => item.maBN === patient.maBN && Array.isArray(item.labs) && item.labs.length > 0),
    'collectedAt',
  )[0];

  if (liveFeed?.labs?.length > 0) {
    await luuDuLieu(CPW_COLLECTIONS.SYNC_AUDIT, {
      loai: 'HIS_LAB_SYNC',
      source: 'HIS_LIVE_FEED',
      maBN: patient.maBN,
      labs: liveFeed.labs,
      createdAt: new Date().toISOString(),
    });
    return { source: 'HIS_LIVE_FEED', labs: chuanHoaDuLieuTextUnicodeRuntime(liveFeed.labs) };
  }

  const allAudit = await layDanhMuc(CPW_COLLECTIONS.SYNC_AUDIT);
  const latest = sortNewest(
    (allAudit || []).filter((item) => item.loai === 'HIS_LAB_SYNC' && item.maBN === patient.maBN),
  )[0];

  if (Array.isArray(latest?.labs) && latest.labs.length > 0) {
    return { source: 'HIS_CACHE', labs: chuanHoaDuLieuTextUnicodeRuntime(latest.labs) };
  }

  const fallbackLabs = templateLabs.map((item) => ({ ...item }));
  await luuDuLieu(CPW_COLLECTIONS.SYNC_AUDIT, {
    loai: 'HIS_LAB_SYNC',
    source: 'TEMPLATE',
    maBN: patient.maBN,
    labs: fallbackLabs,
    createdAt: new Date().toISOString(),
  });

  return { source: 'TEMPLATE', labs: fallbackLabs };
}

export async function cpPushOrderSet({ patient = {}, specialtyId = '', workflowId = '', workflowName = '', node = {}, varianceCode = '' } = {}) {
  const payload = {
    maBN: patient.maBN || '',
    tenBN: patient.tenBN || '',
    workflowId: workflowId || patient.pathwayId || '',
    workflowName: workflowName || patient.pathwayName || '',
    specialtyId,
    stepId: node.stepId || '',
    title: node.title || '',
    orders: node.orders || [],
    varianceCode: varianceCode || node?.variance?.sync_to_emr_code || '',
    pushedAt: new Date().toISOString(),
    status: 'QUEUED_TO_EMR',
  };
  const id = await luuDuLieu(CPW_COLLECTIONS.ORDER_SET_PUSHES, payload);
  await luuDuLieu(CPW_COLLECTIONS.SYNC_AUDIT, {
    loai: 'ORDER_SET_PUSH',
    maBN: payload.maBN,
    refId: id,
    payload,
    createdAt: new Date().toISOString(),
  });
  return { id, ...payload };
}

export async function cpLuuVariance({ patient = {}, specialtyId = '', workflowId = '', workflowName = '', reason = '', varianceCode = '', aiTag = '' } = {}) {
  const payload = {
    maBN: patient.maBN || '',
    tenBN: patient.tenBN || '',
    workflowId: workflowId || patient.pathwayId || '',
    workflowName: workflowName || patient.pathwayName || '',
    specialtyId,
    reason,
    varianceCode,
    aiTag,
    syncedToEmr: true,
    createdAt: new Date().toISOString(),
  };
  const id = await luuDuLieu(CPW_COLLECTIONS.VARIANCE_LOGS, payload);
  await luuDuLieu(CPW_COLLECTIONS.SYNC_AUDIT, {
    loai: 'VARIANCE_SYNC',
    maBN: payload.maBN,
    refId: id,
    payload,
    createdAt: new Date().toISOString(),
  });
  return { id, ...payload };
}

export async function cpLuuPatientOutput({ patient = {}, workflowId = '', workflowName = '', summary = null, html = '', channel = 'HTML' } = {}) {
  const payload = {
    maBN: patient.maBN || '',
    tenBN: patient.tenBN || '',
    workflowId: workflowId || patient.pathwayId || '',
    workflowName: workflowName || patient.pathwayName || '',
    channel,
    summary,
    html,
    createdAt: new Date().toISOString(),
  };
  const id = await luuDuLieu(CPW_COLLECTIONS.PATIENT_OUTPUTS, payload);
  await luuDuLieu(CPW_COLLECTIONS.SYNC_AUDIT, {
    loai: 'PATIENT_OUTPUT',
    maBN: payload.maBN,
    refId: id,
    payload: { channel, summary },
    createdAt: new Date().toISOString(),
  });
  return { id, ...payload };
}

export async function cpLayNhatKyDongBo(maBN = '') {
  const allAudit = await layDanhMuc(CPW_COLLECTIONS.SYNC_AUDIT);
  return sortNewest((allAudit || []).filter((item) => !maBN || item.maBN === maBN)).slice(0, 6);
}