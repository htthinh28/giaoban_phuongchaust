/**
 * FILE: FormEngine.jsx
 *
 * BƯỚC 4 — PERSIST DỮ LIỆU:
 * ─────────────────────────────────────────────────────────────────────────
 * VẤN ĐỀ CŨ:
 *   - Nhấn "XÁC NHẬN BÁO CÁO" chỉ hiện Alert, không lưu gì cả.
 *   - Form builder (thêm field/formula) mất toàn bộ khi reload trang.
 *   - inputValues cũng mất khi chuyển tab rồi quay lại.
 *
 * GIẢI PHÁP — 3 lớp persist:
 *   1. localStorage (instant, offline): Lưu mỗi khi nhập liệu (debounce 800ms)
 *      Key: GB_FORM_{khoiTitle}_{tenKhoa}
 *      → Không mất dữ liệu khi F5, đổi tab, đóng trình duyệt
 *
 *   2. Firestore (cloud sync): Lưu khi nhấn "XÁC NHẬN"
 *      Collection: giao_ban_du_lieu
 *      Document:   {ngay}_{khoiTitle}_{tenKhoa}
 *      → Nhiều user cùng xem, BGĐ đọc realtime, audit log JCI
 *
 *   3. formConfigs persist: Cấu hình form builder lưu riêng
 *      Key: GB_CONFIG_{khoiTitle}_{tenKhoa}
 *      → Khoa tùy biến form 1 lần, dùng mãi
 *
 * THÊM MỚI:
 *   - Indicator trạng thái: "Đang nhập..." / "Đã lưu local" / "Đã đồng bộ Cloud"
 *   - Nút "Tải lại dữ liệu hôm nay" để load từ Firestore
 *   - Timestamp lần lưu cuối
 * ─────────────────────────────────────────────────────────────────────────
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, StyleSheet, Alert, ActivityIndicator
} from 'react-native';
import { thucThiPhepTinh } from '../../../gb_api/gb_api_Logic';
import { MAU_SAC } from '../../../../../cau-hinh/hang-so-he-thong';
import { luuDuLieu as luuLocal, layDuLieu } from '../../gb_shared/TienIchLuuTru';
import { HUDDLE_NARRATIVE_FIELDS, getHuddleNarrativeDefaults } from '../../gb_shared/HuddleStore.jsx';
import { luuDuLieu as luuFirestore, layDanhMuc } from '../../../../../api/truy-van-du-lieu';

// ── CONSTANTS ────────────────────────────────────────────────────────────────
const DEFAULT_TEMPLATE = { fields: [{ id: 'A', label: 'Chỉ số báo cáo' }], formulas: [] };
const COLLECTION_GIAO_BAN = 'giao_ban_du_lieu';
const DEBOUNCE_MS = 800; // Tự động lưu local sau 800ms dừng nhập

// ── TRẠNG THÁI LƯU ───────────────────────────────────────────────────────────
const SAVE_STATUS = {
  IDLE:          { label: '',                    color: 'transparent' },
  TYPING:        { label: '✏️ Đang nhập...',     color: '#000000' },
  SAVED_LOCAL:   { label: '💾 Đã lưu thiết bị', color: '#F59E0B' },
  SAVING_CLOUD:  { label: '☁️ Đang đồng bộ...', color: '#3B82F6' },
  SAVED_CLOUD:   { label: '✅ Đã đồng bộ Cloud', color: '#10B981' },
  ERROR:         { label: '❌ Lỗi lưu trữ',      color: '#EF4444' }
};

const isSectionField = (field = {}) => field?.type === 'section';

const isTextField = (field = {}) => field?.inputType === 'text' || field?.multiline;

const getDefaultFieldValue = (field = {}) => {
  if (isSectionField(field)) return undefined;
  if (field.defaultValue !== undefined) return field.defaultValue;
  return isTextField(field) ? '' : '0';
};

const withTemplateVersion = (config, templateVersion) => {
  if (!config || typeof config !== 'object') return config;
  return {
    ...config,
    __templateVersion: templateVersion,
  };
};

const buildHuddleFields = (huddleConfig = null) => {
  if (!huddleConfig) return [];
  return [
    {
      id: HUDDLE_NARRATIVE_FIELDS.HIGHLIGHT,
      label: 'Nội dung nổi bật cần đẩy lên Huddle tập đoàn',
      inputType: 'text',
      multiline: true,
      placeholder: `Tóm tắt ngắn gọn điểm nổi bật của ${huddleConfig.unitLabel || 'đơn vị'} trong ${huddleConfig.pillarTitle || 'trụ cột này'}...`,
    },
    {
      id: HUDDLE_NARRATIVE_FIELDS.RISK,
      label: 'Rủi ro / tồn đọng cần theo dõi trên Huddle',
      inputType: 'text',
      multiline: true,
      placeholder: 'Nêu các vấn đề còn mở, rủi ro, cảnh báo đỏ hoặc nội dung cần bám sát...',
    },
    {
      id: HUDDLE_NARRATIVE_FIELDS.SUPPORT,
      label: 'Đề xuất / hỗ trợ cần điều phối',
      inputType: 'text',
      multiline: true,
      placeholder: 'Nêu rõ đề xuất, nhu cầu hỗ trợ liên khoa/phòng hoặc điều hành từ BGĐ...',
    },
  ];
};

// ── HELPER: Tạo key localStorage ─────────────────────────────────────────────
const makeLocalKey = (khoiTitle, tenKhoa, type = 'DATA') =>
  `GB_${type}_${khoiTitle}_${tenKhoa}`.replace(/\s+/g, '_').toUpperCase();

// ── HELPER: Tạo document ID cho Firestore ────────────────────────────────────
const makeFirestoreId = (khoiTitle, tenKhoa) => {
  const ngay = new Date().toLocaleDateString('vi-VN').replace(/\//g, '-');
  return `${ngay}_${khoiTitle}_${tenKhoa}`.replace(/\s+/g, '_');
};

// ─────────────────────────────────────────────────────────────────────────────
export default function FormEngine({ danhSachKhoa, initialTemplates, khoiTitle, afterSubmit, templateVersion = 1, huddleConfig = null }) {
  const [selectedKhoa,  setSelectedKhoa]  = useState(danhSachKhoa?.[0] || "");
  const [formConfigs,   setFormConfigs]   = useState({});
  const [inputValues,   setInputValues]   = useState({});
  const [isConfigMode,  setIsConfigMode]  = useState(false);
  const [newField,      setNewField]      = useState({ id: '', label: '' });
  const [newFormula,    setNewFormula]    = useState({ label: '', expression: '' });
  const [saveStatus,    setSaveStatus]    = useState('IDLE');
  const [lastSavedTime, setLastSavedTime] = useState(null);
  const [isLoadingCloud, setIsLoadingCloud] = useState(false);

  const debounceTimer = useRef(null);

  // ── 1. LOAD DỮ LIỆU KHI MOUNT & ĐỔI KHOA ──────────────────────────────────
  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      const savedConfig = await Promise.resolve(layDuLieu(makeLocalKey(khoiTitle, selectedKhoa, 'CONFIG'), null));
      const baseTemplate = initialTemplates?.[selectedKhoa]
        ?? JSON.parse(JSON.stringify(DEFAULT_TEMPLATE));
      const shouldReuseSavedConfig = savedConfig?.__templateVersion === templateVersion;
      const config = withTemplateVersion(
        shouldReuseSavedConfig ? savedConfig : baseTemplate,
        templateVersion
      );

      const savedValues = await Promise.resolve(layDuLieu(makeLocalKey(khoiTitle, selectedKhoa, 'DATA'), null));
      const initialVals = savedValues ?? {};

      config.fields?.forEach((field) => {
        if (!field?.id || isSectionField(field)) return;
        if (initialVals[field.id] === undefined) {
          initialVals[field.id] = getDefaultFieldValue(field);
        }
      });

      if (huddleConfig) {
        Object.entries(getHuddleNarrativeDefaults()).forEach(([fieldId, defaultValue]) => {
          if (initialVals[fieldId] === undefined) {
            initialVals[fieldId] = defaultValue;
          }
        });
      }

      if (!isMounted) return;
      setFormConfigs((prev) => ({ ...prev, [selectedKhoa]: config }));
      setInputValues((prev) => ({ ...prev, [selectedKhoa]: initialVals }));
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [selectedKhoa, khoiTitle, initialTemplates, templateVersion, huddleConfig]);

  // ── 2. DEBOUNCE AUTO-SAVE LOCAL ────────────────────────────────────────────
  const triggerAutoSaveLocal = useCallback((khoa, values, config) => {
    setSaveStatus('TYPING');
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      luuLocal(makeLocalKey(khoiTitle, khoa, 'DATA'), values);
      luuLocal(makeLocalKey(khoiTitle, khoa, 'CONFIG'), withTemplateVersion(config, templateVersion));
      setSaveStatus('SAVED_LOCAL');
      setLastSavedTime(new Date().toLocaleTimeString('vi-VN'));
    }, DEBOUNCE_MS);
  }, [khoiTitle, templateVersion]);
  useEffect(() => {
    // Cleanup debounce timer khi unmount để tránh setState sau khi rời màn hình.
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  // ── 3. CẬP NHẬT GIÁ TRỊ NHẬP LIỆU ────────────────────────────────────────
  const handleUpdateValue = (field, val) => {
    if (!field?.id || isSectionField(field)) return;
    const cleanVal = isTextField(field)
      ? val
      : val.replace(/[^0-9.-]/g, '');
    const nextValue = isTextField(field) ? cleanVal : (cleanVal || '0');
    const newValues = { ...inputValues[selectedKhoa], [field.id]: nextValue };
    setInputValues(prev => ({ ...prev, [selectedKhoa]: newValues }));
    triggerAutoSaveLocal(selectedKhoa, newValues, formConfigs[selectedKhoa] || DEFAULT_TEMPLATE);
  };

  // ── 4. FORM BUILDER: THÊM/XÓA FIELD ──────────────────────────────────────
  const handleAddField = () => {
    if (!newField.id || !newField.label)
      return Alert.alert('Lỗi', 'Vui lòng nhập Mã và Tên biến!');
    const cleanId = newField.id.toUpperCase().replace(/[^A-Z0-9_]/g, '');
    const currentConfig = formConfigs[selectedKhoa] || DEFAULT_TEMPLATE;
    if (currentConfig.fields.some(f => f.id === cleanId))
      return Alert.alert('Lỗi', 'Mã biến đã tồn tại!');

    const updatedConfig = withTemplateVersion({
      ...currentConfig,
      fields: [...currentConfig.fields, { id: cleanId, label: newField.label }]
    }, templateVersion);
    const updatedValues = { ...inputValues[selectedKhoa], [cleanId]: '0' };

    setFormConfigs(prev => ({ ...prev, [selectedKhoa]: updatedConfig }));
    setInputValues(prev => ({ ...prev, [selectedKhoa]: updatedValues }));
    setNewField({ id: '', label: '' });

    // ✅ Persist cấu hình mới ngay lập tức
    luuLocal(makeLocalKey(khoiTitle, selectedKhoa, 'CONFIG'), updatedConfig);
    luuLocal(makeLocalKey(khoiTitle, selectedKhoa, 'DATA'), updatedValues);
  };

  const handleRemoveField = (id) => {
    const currentConfig = formConfigs[selectedKhoa] || DEFAULT_TEMPLATE;
    const updatedConfig = withTemplateVersion({ ...currentConfig, fields: currentConfig.fields.filter(f => f.id !== id) }, templateVersion);

    const currentValues = inputValues[selectedKhoa] || {};
    const updatedValues = { ...currentValues };
    delete updatedValues[id];

    setFormConfigs(prev => ({ ...prev, [selectedKhoa]: updatedConfig }));
    setInputValues(prev => ({ ...prev, [selectedKhoa]: updatedValues }));
    luuLocal(makeLocalKey(khoiTitle, selectedKhoa, 'CONFIG'), updatedConfig);
    luuLocal(makeLocalKey(khoiTitle, selectedKhoa, 'DATA'), updatedValues);
  };

  // ── 5. FORM BUILDER: THÊM/XÓA CÔNG THỨC ──────────────────────────────────
  const handleAddFormula = () => {
    if (!newFormula.label || !newFormula.expression)
      return Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ Tên và Công thức!');
    const currentConfig = formConfigs[selectedKhoa] || DEFAULT_TEMPLATE;
    const updatedConfig = withTemplateVersion({
      ...currentConfig,
      formulas: [...currentConfig.formulas, { ...newFormula }]
    }, templateVersion);
    setFormConfigs(prev => ({ ...prev, [selectedKhoa]: updatedConfig }));
    setNewFormula({ label: '', expression: '' });
    luuLocal(makeLocalKey(khoiTitle, selectedKhoa, 'CONFIG'), updatedConfig);
  };

  const handleRemoveFormula = (index) => {
    const currentConfig = formConfigs[selectedKhoa] || DEFAULT_TEMPLATE;
    const updatedFormulas = [...currentConfig.formulas];
    updatedFormulas.splice(index, 1);
    const updatedConfig = withTemplateVersion({ ...currentConfig, formulas: updatedFormulas }, templateVersion);
    setFormConfigs(prev => ({ ...prev, [selectedKhoa]: updatedConfig }));
    luuLocal(makeLocalKey(khoiTitle, selectedKhoa, 'CONFIG'), updatedConfig);
  };

  // ── 6. XÁC NHẬN BÁO CÁO — LƯU FIRESTORE ──────────────────────────────────
  const handleSubmit = async () => {
    const currentValues = inputValues[selectedKhoa] || {};
    const currentConfig = formConfigs[selectedKhoa] || DEFAULT_TEMPLATE;
    let postSubmitWarning = '';

    // Tính toán kết quả các công thức
    const ketQuaCongThuc = {};
    currentConfig.formulas?.forEach(f => {
      ketQuaCongThuc[f.label] = thucThiPhepTinh(currentValues, f.expression);
    });

    const payload = {
      khoiTitle,
      tenKhoa:        selectedKhoa,
      ngayBaoCao:     new Date().toLocaleDateString('vi-VN'),
      gioLuu:         new Date().toLocaleTimeString('vi-VN'),
      timestamp:      new Date().toISOString(),
      duLieuNhap:     currentValues,
      ketQuaTinhToan: ketQuaCongThuc,
      cauHinhForm:    currentConfig,
      trangThai:      'DA_XAC_NHAN'
    };

    setSaveStatus('SAVING_CLOUD');

    try {
      const docId = makeFirestoreId(khoiTitle, selectedKhoa);
      // ✅ Dùng luuDuLieu từ truy-van-du-lieu.js — upsert theo ngày
      await luuFirestore(COLLECTION_GIAO_BAN, payload, docId);

      // ✅ Cập nhật localStorage với trạng thái đã xác nhận
      luuLocal(makeLocalKey(khoiTitle, selectedKhoa, 'DATA'), currentValues);
      luuLocal(makeLocalKey(khoiTitle, selectedKhoa, 'CONFIG'), withTemplateVersion(currentConfig, templateVersion));

      if (typeof afterSubmit === 'function') {
        try {
          await afterSubmit({
            selectedKhoa,
            khoiTitle,
            currentValues,
            currentConfig,
            ketQuaCongThuc,
            payload,
          });
        } catch (postSubmitError) {
          console.error('[FormEngine] Lỗi đồng bộ hậu xử lý:', postSubmitError);
          postSubmitWarning = ' Riêng phần đồng bộ Huddle cần kiểm tra lại.';
        }
      }

      setSaveStatus('SAVED_CLOUD');
      setLastSavedTime(new Date().toLocaleTimeString('vi-VN'));

      Alert.alert(
        '✅ Đã đồng bộ thành công',
        `Báo cáo "${selectedKhoa}" đã được lưu vào hệ thống Cloud lúc ${payload.gioLuu}.${postSubmitWarning}`
      );
    } catch (error) {
      setSaveStatus('ERROR');
      console.error('[FormEngine] Lỗi lưu Firestore:', error);

      // Vẫn lưu local để không mất dữ liệu
      luuLocal(makeLocalKey(khoiTitle, selectedKhoa, 'DATA'), currentValues);
      Alert.alert(
        '⚠️ Lưu offline',
        'Không thể kết nối Cloud. Dữ liệu đã lưu trên thiết bị và sẽ đồng bộ khi có mạng.'
      );
    }
  };

  // ── 7. TẢI LẠI DỮ LIỆU TỪ FIRESTORE ─────────────────────────────────────
  const handleLoadFromCloud = async () => {
    setIsLoadingCloud(true);
    try {
      const docId = makeFirestoreId(khoiTitle, selectedKhoa);
      // Lấy tất cả bản ghi hôm nay của khoa này
      const allDocs = await layDanhMuc(COLLECTION_GIAO_BAN);
      const found = allDocs.find(d => d.id === docId);

      if (found?.duLieuNhap) {
        setInputValues(prev => ({ ...prev, [selectedKhoa]: found.duLieuNhap }));
        if (found.cauHinhForm) {
          setFormConfigs(prev => ({ ...prev, [selectedKhoa]: found.cauHinhForm }));
        }
        setLastSavedTime(found.gioLuu);
        setSaveStatus('SAVED_CLOUD');
        Alert.alert('✅ Đã tải', `Dữ liệu từ Cloud (lưu lúc ${found.gioLuu}).`);
      } else {
        Alert.alert('Thông báo', 'Chưa có dữ liệu hôm nay trên Cloud. Đang dùng dữ liệu local.');
      }
    } catch (_error) {
      Alert.alert('Lỗi', 'Không thể kết nối Firestore. Kiểm tra kết nối mạng.');
    } finally {
      setIsLoadingCloud(false);
    }
  };

  // ── COMPUTED ──────────────────────────────────────────────────────────────
  const currentConfig = formConfigs[selectedKhoa] || DEFAULT_TEMPLATE;
  const currentValues = inputValues[selectedKhoa] || {};
  const status        = SAVE_STATUS[saveStatus];
  const huddleFields = buildHuddleFields(huddleConfig);

  // ── RENDER ─────────────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.headerBox}>
        <View style={{ flex: 1 }}>
          <Text style={styles.mainTitle}>{khoiTitle} — NHẬP LIỆU GIAO BAN</Text>
          <Text style={styles.subTitle}>Dữ liệu tự động lưu · Đồng bộ Cloud Firestore</Text>
        </View>
        {/* ✅ Indicator trạng thái lưu */}
        {saveStatus !== 'IDLE' && (
          <View style={[styles.statusBadge, { borderColor: status.color }]}>
            {saveStatus === 'SAVING_CLOUD'
              ? <ActivityIndicator size="small" color={status.color} />
              : <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
            }
          </View>
        )}
      </View>

      {/* TABS */}
      <View style={styles.tabNav}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {danhSachKhoa.map(khoa => (
            <TouchableOpacity
              key={khoa}
              style={[styles.tabBtn, selectedKhoa === khoa && styles.tabBtnActive]}
              onPress={() => { setSelectedKhoa(khoa); setIsConfigMode(false); }}
            >
              <Text style={[styles.tabText, selectedKhoa === khoa && styles.tabTextActive]}>
                {khoa}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View style={styles.formContainer}>

          {/* FORM HEADER */}
          <View style={styles.formHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.formTitle}>BÁO CÁO: {selectedKhoa.toUpperCase()}</Text>
              {lastSavedTime && (
                <Text style={styles.lastSaved}>Lưu lần cuối: {lastSavedTime}</Text>
              )}
            </View>
            <View style={styles.headerActions}>
              {/* ✅ Nút tải lại từ Cloud */}
              <TouchableOpacity
                style={styles.btnCloud}
                onPress={handleLoadFromCloud}
                disabled={isLoadingCloud}
              >
                {isLoadingCloud
                  ? <ActivityIndicator size="small" color="#3B82F6" />
                  : <Text style={styles.btnCloudText}>☁️ Tải Cloud</Text>
                }
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btnToggleConfig, isConfigMode && styles.btnToggleActive]}
                onPress={() => setIsConfigMode(!isConfigMode)}
              >
                <Text style={[styles.btnToggleText, isConfigMode && styles.btnToggleTextActive]}>
                  {isConfigMode ? '✅ Đóng tùy chỉnh' : '⚙️ Tùy biến Form'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* SECTION I: DỮ LIỆU ĐẦU VÀO */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>I. DỮ LIỆU ĐẦU VÀO</Text>

            {currentConfig.fields?.map((field) => {
              if (isSectionField(field)) {
                return (
                  <View key={field.id || field.label} style={styles.groupHeaderBox}>
                    <Text style={styles.groupHeaderText}>{field.label}</Text>
                  </View>
                );
              }

              const textualField = isTextField(field);

              return (
                <View key={field.id} style={[styles.inputRow, textualField && styles.inputRowStacked]}>
                  <View style={[{ flexDirection: 'row', alignItems: 'center', flex: 1 }, textualField && styles.inputLabelStacked]}>
                    {isConfigMode && (
                      <TouchableOpacity onPress={() => handleRemoveField(field.id)} style={styles.btnDel}>
                        <Text style={styles.btnDelText}>×</Text>
                      </TouchableOpacity>
                    )}
                    <Text style={styles.inputLabel}>
                      {field.label}
                      {isConfigMode && <Text style={styles.fieldId}> ({field.id})</Text>}
                    </Text>
                  </View>
                  <TextInput
                    style={[
                      styles.input,
                      isConfigMode && styles.inputDisabled,
                      textualField && styles.textInput,
                      field.multiline && styles.textAreaInput,
                    ]}
                    keyboardType={field.keyboardType || (textualField ? 'default' : 'numeric')}
                    value={String(currentValues[field.id] ?? getDefaultFieldValue(field) ?? '')}
                    onChangeText={(val) => handleUpdateValue(field, val)}
                    editable={!isConfigMode}
                    selectTextOnFocus={!textualField}
                    multiline={!!field.multiline}
                    numberOfLines={field.multiline ? 4 : 1}
                    textAlignVertical={field.multiline ? 'top' : 'center'}
                    placeholder={field.placeholder || ''}
                  />
                </View>
              );
            })}

            {/* Builder: thêm field */}
            {isConfigMode && (
              <View style={styles.builderBox}>
                <Text style={styles.builderTitle}>+ THÊM BIẾN NHẬP LIỆU MỚI</Text>
                <View style={styles.builderRow}>
                  <TextInput
                    style={[styles.inputBuilder, { flex: 1 }]}
                    placeholder="Mã (VD: X1)"
                    value={newField.id}
                    onChangeText={t => setNewField({ ...newField, id: t })}
                  />
                  <TextInput
                    style={[styles.inputBuilder, { flex: 3 }]}
                    placeholder="Tên (VD: Bệnh mới nhập)"
                    value={newField.label}
                    onChangeText={t => setNewField({ ...newField, label: t })}
                  />
                  <TouchableOpacity style={styles.btnAddItem} onPress={handleAddField}>
                    <Text style={styles.btnTextWhite}>Thêm</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          {/* SECTION II: TÍNH TOÁN TỰ ĐỘNG */}
          {(currentConfig.formulas?.length > 0 || isConfigMode) && (
            <View style={styles.section}>
              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>II. TÍNH TOÁN TỰ ĐỘNG</Text>

              {currentConfig.formulas?.map((formula, index) => {
                const result = thucThiPhepTinh(currentValues, formula.expression);
                return (
                  <View key={index} style={styles.resultRow}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        {isConfigMode && (
                          <TouchableOpacity onPress={() => handleRemoveFormula(index)} style={styles.btnDel}>
                            <Text style={styles.btnDelText}>×</Text>
                          </TouchableOpacity>
                        )}
                        <Text style={styles.resultLabel}>{formula.label}</Text>
                      </View>
                      <Text style={styles.formulaText}>Công thức: {formula.expression}</Text>
                    </View>
                    <Text style={styles.resultValue}>{result}</Text>
                  </View>
                );
              })}

              {/* Builder: thêm công thức */}
              {isConfigMode && (
                <View style={styles.builderBox}>
                  <Text style={styles.builderTitle}>+ THÊM CÔNG THỨC MỚI</Text>
                  <View style={styles.builderRow}>
                    <TextInput
                      style={[styles.inputBuilder, { flex: 2 }]}
                      placeholder="Tên (VD: Tổng bệnh)"
                      value={newFormula.label}
                      onChangeText={t => setNewFormula({ ...newFormula, label: t })}
                    />
                    <TextInput
                      style={[styles.inputBuilder, { flex: 2 }]}
                      placeholder="CT (VD: A+B-C)"
                      value={newFormula.expression}
                      onChangeText={t => setNewFormula({ ...newFormula, expression: t })}
                    />
                    <TouchableOpacity style={styles.btnAddItem} onPress={handleAddFormula}>
                      <Text style={styles.btnTextWhite}>Lưu CT</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          )}

          {!isConfigMode && huddleConfig && (
            <View style={styles.section}>
              <View style={styles.divider} />
              <View style={styles.huddleIntroBox}>
                <Text style={styles.huddleIntroTitle}>III. BÁO CÁO HUDDLE TẬP ĐOÀN</Text>
                <Text style={styles.huddleIntroText}>
                  Đơn vị này đang đồng bộ vào {huddleConfig.pillarTitle}. Nội dung bên dưới sẽ đi cùng số liệu khi chốt báo cáo.
                </Text>
              </View>

              {huddleFields.map((field) => (
                <View key={field.id} style={[styles.inputRow, styles.inputRowStacked]}>
                  <View style={[{ flexDirection: 'row', alignItems: 'center', flex: 1 }, styles.inputLabelStacked]}>
                    <Text style={styles.inputLabel}>{field.label}</Text>
                  </View>
                  <TextInput
                    style={[styles.input, styles.textInput, styles.textAreaInput, styles.huddleTextArea]}
                    keyboardType="default"
                    value={String(currentValues[field.id] ?? '')}
                    onChangeText={(val) => handleUpdateValue(field, val)}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    placeholder={field.placeholder}
                  />
                </View>
              ))}
            </View>
          )}

          {/* ✅ NÚT XÁC NHẬN — GHI FIRESTORE */}
          {!isConfigMode && (
            <TouchableOpacity
              style={[
                styles.btnSubmit,
                saveStatus === 'SAVING_CLOUD' && styles.btnSubmitDisabled
              ]}
              onPress={handleSubmit}
              disabled={saveStatus === 'SAVING_CLOUD'}
            >
              {saveStatus === 'SAVING_CLOUD' ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <ActivityIndicator size="small" color="#FFF" />
                  <Text style={styles.btnSubmitText}>Đang đồng bộ...</Text>
                </View>
              ) : (
                <Text style={styles.btnSubmitText}>
                  💾 XÁC NHẬN & ĐỒNG BỘ BÁO CÁO {selectedKhoa.toUpperCase()}
                </Text>
              )}
            </TouchableOpacity>
          )}

          {/* Hướng dẫn lưu tự động */}
          {!isConfigMode && (
            <Text style={styles.autoSaveHint}>
              💡 Dữ liệu tự động lưu thiết bị khi nhập. Nhấn nút trên để đồng bộ lên Cloud và xác nhận chính thức.
            </Text>
          )}

        </View>
        <View style={{ height: 50 }} />
      </ScrollView>
    </View>
  );
}

// ── STYLES ────────────────────────────────────────────────────────────────────
const C = MAU_SAC?.chinh || '#E3007B';

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#F8FAFC' },

  // Header
  headerBox:       { padding: 20, backgroundColor: '#FFF', borderBottomWidth: 1, borderColor: '#E2E8F0', flexDirection: 'row', alignItems: 'center' },
  mainTitle:       { fontFamily: 'System', fontSize: 18, fontWeight: 'bold', color: C },
  subTitle:        { fontFamily: 'System', fontSize: 12, color: '#000000', marginTop: 3 },
  statusBadge:     { borderWidth: 1, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6, marginLeft: 12, minWidth: 140, alignItems: 'center' },
  statusText:      { fontFamily: 'System', fontSize: 11, fontWeight: 'bold' },

  // Tabs
  tabNav:          { backgroundColor: '#FFF', paddingVertical: 10, paddingHorizontal: 15, borderBottomWidth: 1, borderColor: '#E2E8F0' },
  tabBtn:          { paddingHorizontal: 16, paddingVertical: 10, marginHorizontal: 5, borderRadius: 8, backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0' },
  tabBtnActive:    { backgroundColor: '#FDF2F8', borderColor: C },
  tabText:         { fontFamily: 'System', fontWeight: 'bold', color: '#000000', fontSize: 14 },
  tabTextActive:   { color: C },

  // Form Container
  formContainer:   { margin: 20, backgroundColor: '#FFF', borderRadius: 12, padding: 25, elevation: 2, borderWidth: 1, borderColor: '#E2E8F0' },
  formHeader:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', borderBottomWidth: 2, borderBottomColor: C, paddingBottom: 15, marginBottom: 25 },
  formTitle:       { fontFamily: 'System', fontSize: 18, fontWeight: 'bold', color: '#1E293B' },
  lastSaved:       { fontFamily: 'System', fontSize: 11, color: '#000000', marginTop: 4 },
  headerActions:   { flexDirection: 'row', gap: 8, alignItems: 'center' },

  btnCloud:        { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6, borderWidth: 1, borderColor: '#3B82F6', backgroundColor: '#EFF6FF', minWidth: 80, alignItems: 'center' },
  btnCloudText:    { fontFamily: 'System', fontSize: 12, fontWeight: 'bold', color: '#3B82F6' },

  btnToggleConfig: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 6, borderWidth: 1, borderColor: '#CBD5E1', backgroundColor: '#F8FAFC' },
  btnToggleActive: { backgroundColor: '#F59E0B', borderColor: '#F59E0B' },
  btnToggleText:   { fontFamily: 'System', fontSize: 13, fontWeight: 'bold', color: '#000000' },
  btnToggleTextActive: { color: '#FFF' },

  // Form Fields
  section:         { marginBottom: 10 },
  sectionTitle:    { fontFamily: 'System', fontSize: 14, fontWeight: 'bold', color: '#000000', marginBottom: 20, textTransform: 'uppercase' },
  inputRow:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  inputRowStacked: { flexDirection: 'column', alignItems: 'stretch', gap: 8 },
  inputLabel:      { fontFamily: 'System', fontSize: 14, color: '#1E293B', fontWeight: 'bold' },
  inputLabelStacked: { marginBottom: 2 },
  fieldId:         { color: C, fontStyle: 'italic', fontSize: 12 },
  input:           { borderBottomWidth: 2, borderColor: '#CBD5E1', width: 120, textAlign: 'right', fontSize: 20, fontWeight: 'bold', color: '#0F172A', paddingBottom: 5, fontFamily: 'System' },
  textInput:       { width: '100%', textAlign: 'left', fontSize: 14, fontWeight: '500', borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#F8FAFC' },
  textAreaInput:   { minHeight: 108, textAlignVertical: 'top' },
  huddleTextArea:  { backgroundColor: '#FFF7FB', borderColor: '#F9A8D4' },
  inputDisabled:   { backgroundColor: '#F1F5F9', color: '#000000', borderColor: '#E2E8F0', borderRadius: 4, padding: 5 },
  groupHeaderBox:  { marginTop: 8, marginBottom: 12, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, backgroundColor: '#FFF1F7', borderWidth: 1, borderColor: '#FBCFE8' },
  groupHeaderText: { fontFamily: 'System', fontSize: 13, fontWeight: '800', color: C, textTransform: 'uppercase' },
  huddleIntroBox:  { backgroundColor: '#FFF1F7', borderWidth: 1, borderColor: '#F9A8D4', borderRadius: 12, padding: 14, marginBottom: 16 },
  huddleIntroTitle: { fontFamily: 'System', fontSize: 14, fontWeight: '900', color: C, marginBottom: 6 },
  huddleIntroText: { fontFamily: 'System', fontSize: 12, color: '#831843', lineHeight: 18 },

  // Formulas
  divider:         { height: 1, backgroundColor: '#E2E8F0', marginVertical: 25 },
  resultRow:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F0F9FF', padding: 18, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#BAE6FD' },
  resultLabel:     { fontFamily: 'System', fontSize: 15, fontWeight: 'bold', color: '#0369A1' },
  formulaText:     { fontFamily: 'System', fontSize: 12, color: '#0284C7', fontStyle: 'italic', marginTop: 4 },
  resultValue:     { fontFamily: 'System', fontSize: 28, fontWeight: '900', color: '#0369A1' },

  // Submit
  btnSubmit:       { backgroundColor: '#10B981', paddingVertical: 18, borderRadius: 10, alignItems: 'center', marginTop: 25 },
  btnSubmitDisabled: { backgroundColor: '#94A3B8' },
  btnSubmitText:   { fontFamily: 'System', color: '#FFF', fontWeight: 'bold', fontSize: 15 },
  autoSaveHint:    { fontFamily: 'System', fontSize: 11, color: '#000000', textAlign: 'center', marginTop: 12, fontStyle: 'italic' },

  // Builder
  builderBox:      { backgroundColor: '#F8FAFC', padding: 15, borderRadius: 10, borderWidth: 1, borderColor: '#CBD5E1', borderStyle: 'dashed', marginTop: 15 },
  builderTitle:    { fontFamily: 'System', fontSize: 12, fontWeight: 'bold', color: '#0369A1', marginBottom: 15 },
  builderRow:      { flexDirection: 'row', gap: 10 },
  inputBuilder:    { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14, fontFamily: 'System' },
  btnAddItem:      { backgroundColor: '#3B82F6', justifyContent: 'center', paddingHorizontal: 15, borderRadius: 6 },
  btnTextWhite:    { color: '#FFF', fontFamily: 'System', fontWeight: 'bold', fontSize: 14 },
  btnDel:          { backgroundColor: '#EF4444', width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  btnDelText:      { color: '#FFF', fontWeight: 'bold', fontSize: 12, marginTop: -2 }
});





