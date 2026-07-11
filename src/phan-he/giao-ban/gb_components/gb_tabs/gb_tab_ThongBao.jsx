/**
 * FILE: gb_tab_ThongBao.jsx
 * CHỨC NĂNG: Quản lý chỉ đạo Ban Giám Đốc (Phát hành & Giám sát xác nhận)
 * CẬP NHẬT: Đồng bộ tức thì nội dung và File đính kèm lên Header tổng toàn viện.
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TextInput, Alert, Platform
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { GB_HeaderSection, GB_Badge } from '../gb_shared/gb_common_UI';
import { luuDuLieu, layDuLieu } from '../gb_shared/TienIchLuuTru';

const KEY_ACTIVE  = 'CHỈ_ĐẠO_ĐANG_CHẠY';
const KEY_ARCHIVE = 'KHO_LƯU_TRỮ_CHỈ_ĐẠO';

const tinhTrangThaiDoc = (item) => {
  const soKhoaDaXem = item.daXem?.length ?? 0;
  if (soKhoaDaXem === 0) return { label: '⏳ Chưa có khoa nào xác nhận', color: '#F59E0B' };
  return { label: `✅ Đã có ${soKhoaDaXem} khoa xác nhận`, color: '#10B981' };
};

export default function GbTabThongBao() {
  const [activeDirs,   setActiveDirs]   = useState([]);
  const [archivedDirs, setArchivedDirs] = useState([]);
  const [newUnit,      setNewUnit]      = useState('');
  const [newContent,   setNewContent]   = useState('');
  const [attachedFile, setAttachedFile] = useState(null); 
  const [expandedId,   setExpandedId]   = useState(null);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const rawActive = await layDuLieu(KEY_ACTIVE, []);
      const rawArchive = await layDuLieu(KEY_ARCHIVE, []);
      setActiveDirs(Array.isArray(rawActive) ? rawActive : []);
      setArchivedDirs(Array.isArray(rawArchive) ? rawArchive : []);
    };
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
      if (result.canceled) return;

      const asset = result.assets?.[0] || result;
      if (!asset?.uri) {
        Alert.alert('Lỗi dữ liệu', 'Không lấy được tệp đính kèm từ thiết bị.');
        return;
      }

      setAttachedFile({
        name: asset.name || 'Tai_lieu_dinh_kem',
        uri: asset.uri,
        size: asset.size || 0,
      });
    } catch (_err) {
      Alert.alert('Lỗi', 'Không thể truy cập kho dữ liệu của thiết bị.');
    }
  };

  const removeAttachedFile = () => setAttachedFile(null);

  // Ham phat lenh: cap nhat dong bo header toan vien
  const handleAddDirective = async () => {
    if (isPublishing) return;
    setIsPublishing(true);

    try {
      const unitText = newUnit || '';
      const contentText = newContent || '';

      if (!contentText.trim() || !unitText.trim()) {
        Alert.alert('Lỗi', 'Vui lòng nhập đơn vị nhận và nội dung chỉ đạo!');
        return;
      }

      const bayGio = new Date();
      const thoiGianChuoi = bayGio.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const ngayChuoi = bayGio.toLocaleDateString('vi-VN');

      const fileData = attachedFile ? {
        name: attachedFile.name || 'Tai_lieu_dinh_kem',
        uri:  attachedFile.uri || '',
        size: attachedFile.size || 0,
      } : null;

      const newDirective = {
        id: Date.now(),
        unit: unitText.trim(),
        content: contentText.trim(),
        thoiGianPhat: `${thoiGianChuoi} - ${ngayChuoi}`,
        file: fileData,
        daXem: [],
        status: 'Đang hiệu lực',
        color: '#DC2626'
      };

      // 1. Lưu vào danh sách quản lý Huddle
      const currentList = Array.isArray(activeDirs) ? activeDirs : [];
      const updated = [newDirective, ...currentList];
      setActiveDirs(updated);
      await luuDuLieu(KEY_ACTIVE, updated);

      // 2. ✅ ĐỒNG BỘ LÊN HEADER CHUNG (Kế thừa dữ liệu cũ, chỉ đè Thông báo và File)
      const summaryCu = await layDuLieu('GLOBAL_DASHBOARD_SUMMARY', {});
      const summaryMoi = {
        ...summaryCu,
        thongBao: contentText.trim(),
        fileDinhKem: fileData // Lưu thêm file đính kèm cho Banner
      };
      await luuDuLieu('GLOBAL_DASHBOARD_SUMMARY', summaryMoi);

      setNewUnit(''); setNewContent(''); setAttachedFile(null);
      Alert.alert('Thành công', `✅ Chỉ đạo đã được phát hành toàn viện lúc ${thoiGianChuoi}.`);
      
    } catch (_error) {
      Alert.alert('Lỗi hệ thống', 'Đã xảy ra sự cố khi phát lệnh.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleForceArchive = (id) => {
    const runArchive = async () => {
      const item = activeDirs.find(i => i.id === id);
      if (!item) return;

      const currentArchive = Array.isArray(archivedDirs) ? archivedDirs : [];
      const updatedArchive = [{ ...item, status: 'Đã hoàn thành', color: '#10B981', completedAt: new Date().toISOString() }, ...currentArchive];
      const updatedActive = activeDirs.filter(i => i.id !== id);

      setArchivedDirs(updatedArchive);
      setActiveDirs(updatedActive);
      await luuDuLieu(KEY_ARCHIVE, updatedArchive);
      await luuDuLieu(KEY_ACTIVE,  updatedActive);

      if (updatedActive.length === 0) {
        const summaryCu = await layDuLieu('GLOBAL_DASHBOARD_SUMMARY', {});
        await luuDuLieu('GLOBAL_DASHBOARD_SUMMARY', {
          ...summaryCu,
          thongBao: '',
          fileDinhKem: null,
        });
      }
    };

    if (Platform.OS === 'web') {
      const ok = globalThis.confirm('Chuyển chỉ đạo này vào Kho lưu trữ lịch sử?');
      if (ok) {
        runArchive();
      }
      return;
    }

    Alert.alert('Xác nhận', 'Chuyển chỉ đạo này vào Kho lưu trữ lịch sử?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đồng ý', onPress: runArchive }
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <GB_HeaderSection title="QUẢN LÝ CHỈ ĐẠO BAN GIÁM ĐỐC" icon="📢" />

      {/* ── KHU VỰC SOẠN THẢO ── */}
      <View style={styles.composeBox}>
        <Text style={styles.composeTitle}>✍️ PHÁT HÀNH CHỈ ĐẠO MỚI</Text>

        <View style={styles.inputWrapper}>
          <Text style={styles.miniLabel}>ĐƠN VỊ TIẾP NHẬN (*):</Text>
          <TextInput style={styles.inputSingle} placeholder="VD: Toàn viện, Khoa Sản..." value={newUnit} onChangeText={setNewUnit} />
        </View>

        <View style={styles.inputWrapper}>
          <Text style={styles.miniLabel}>TÀI LIỆU ĐÍNH KÈM (SOP, Công văn...):</Text>
          {!attachedFile ? (
            <TouchableOpacity style={styles.btnPick} onPress={handlePickDocument}>
              <Text style={styles.btnPickText}>📎 Chọn file đính kèm...</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.fileBox}>
              <View style={styles.fileInfo}>
                <Text style={styles.fileName} numberOfLines={1}>📄 {attachedFile.name}</Text>
                <Text style={styles.fileSize}>({attachedFile.size ? (attachedFile.size / 1024).toFixed(1) : 0} KB)</Text>
              </View>
              <TouchableOpacity onPress={removeAttachedFile}><Text style={styles.btnRemoveFile}>Gỡ bỏ ✕</Text></TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.inputWrapper}>
          <Text style={styles.miniLabel}>NỘI DUNG CHỈ ĐẠO (*):</Text>
          <TextInput style={styles.inputMulti} multiline placeholder="Nhập nội dung..." value={newContent} onChangeText={setNewContent} />
        </View>

        <TouchableOpacity style={[styles.btnAdd, isPublishing && styles.btnAddDisabled]} onPress={handleAddDirective} disabled={isPublishing}>
          <Text style={styles.btnAddText}>{isPublishing ? 'ĐANG PHÁT LỆNH...' : '🚀 PHÁT LỆNH ĐẾN CÁC KHOA & HEADER'}</Text>
        </TouchableOpacity>
      </View>

      {/* ── DANH SÁCH ĐANG HIỆU LỰC ── */}
      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>NHẬT KÝ LỆNH ĐÃ PHÁT</Text></View>
      {activeDirs.length === 0 && <Text style={styles.emptyText}>Hiện không có chỉ đạo nào.</Text>}

      {activeDirs.map(item => {
        const trangThai = tinhTrangThaiDoc(item);
        const soKhoaDaXem = item.daXem?.length ?? 0;
        const isExpanded = expandedId === item.id;

        return (
          <View key={item.id} style={styles.cardActive}>
            <View style={styles.cardHeader}>
              <Text style={styles.txtUnit}>📍 Gửi: {item.unit.toUpperCase()}</Text>
              <GB_Badge label={item.status} color={item.color} />
            </View>

            <View style={styles.dispatchStatusTable}>
               <View style={styles.dispatchRow}><Text style={styles.dispatchLabel}>🕒 Phát lệnh:</Text><Text style={styles.dispatchValue}>{item.thoiGianPhat || 'Vừa xong'}</Text></View>
               <View style={styles.dispatchRow}><Text style={styles.dispatchLabel}>Trạng thái:</Text><Text style={[styles.dispatchValue, {color: '#059669'}]}>Đã gửi thành công</Text></View>
            </View>

            <Text style={styles.txtContent}>{item.content}</Text>
            {item.file && (
              <View style={styles.attachmentLink}>
                <Text style={styles.txtFileLabel}>📎 Tài liệu đính kèm:</Text>
                <Text style={styles.txtFileName}>{item.file.name}</Text>
              </View>
            )}

            <TouchableOpacity style={styles.trackingRow} onPress={() => setExpandedId(isExpanded ? null : item.id)}>
              <Text style={[styles.txtTrackingMain, { color: trangThai.color }]}>{trangThai.label}</Text>
              {soKhoaDaXem > 0 && <Text style={styles.txtExpandHint}>{isExpanded ? '▲ Thu gọn' : '▼ Chi tiết'}</Text>}
            </TouchableOpacity>

            {isExpanded && soKhoaDaXem > 0 && (
              <View style={styles.expandBox}>
                <Text style={styles.expandTitle}>Đã nhận lệnh:</Text>
                {item.daXem.map((khoa, i) => <Text key={i} style={styles.expandItem}>✅ {khoa}</Text>)}
              </View>
            )}

            <View style={styles.cardFooter}>
              <Text style={styles.txtTime}>Mã lệnh: #{item.id}</Text>
              <TouchableOpacity style={styles.btnArchive} onPress={() => handleForceArchive(item.id)}>
                <Text style={styles.btnArchiveText}>Lưu trữ</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      })}
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, backgroundColor: '#F8FAFC' },
  composeBox: { backgroundColor: '#FFF', padding: 20, borderRadius: 12, borderWidth: 2, borderColor: '#FCE7F3', marginBottom: 25, elevation: 3 },
  composeTitle: { fontFamily: 'System', fontSize: 16, fontWeight: 'bold', color: '#E3007B', marginBottom: 20, textAlign: 'center' },
  inputWrapper: { marginBottom: 15 },
  miniLabel: { fontFamily: 'System', fontSize: 11, fontWeight: 'bold', color: '#000000', marginBottom: 6 },
  inputSingle: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 12, backgroundColor: '#F1F5F9', fontFamily: 'System', fontSize: 14 },
  inputMulti: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 12, minHeight: 90, textAlignVertical: 'top', backgroundColor: '#F1F5F9', fontFamily: 'System', fontSize: 14 },
  btnPick: { borderWidth: 1, borderColor: '#E3007B', borderStyle: 'dashed', borderRadius: 8, padding: 12, alignItems: 'center', backgroundColor: '#FFF0F5' },
  btnPickText: { color: '#E3007B', fontWeight: 'bold', fontSize: 13, fontFamily: 'System' },
  fileBox: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F0FDF4', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#BBF7D0' },
  fileInfo: { flex: 1 }, fileName: { color: '#166534', fontWeight: 'bold', fontSize: 13, fontFamily: 'System' }, fileSize: { color: '#000000', fontSize: 11 },
  btnRemoveFile: { color: '#DC2626', fontSize: 12, fontWeight: 'bold' },
  btnAdd: { backgroundColor: '#E3007B', padding: 16, borderRadius: 8, alignItems: 'center', marginTop: 10, elevation: 2 },
  btnAddDisabled: { opacity: 0.7 },
  btnAddText: { color: '#FFF', fontWeight: 'bold', fontSize: 15, fontFamily: 'System' },
  sectionHeader: { borderBottomWidth: 2, borderBottomColor: '#E2E8F0', paddingBottom: 10, marginBottom: 15 },
  sectionTitle: { fontFamily: 'System', fontSize: 14, fontWeight: 'bold', color: '#DC2626' },
  cardActive: { backgroundColor: '#FFF', borderRadius: 10, padding: 15, marginBottom: 15, borderWidth: 1, borderColor: '#FCA5A5', borderLeftWidth: 6 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  txtUnit: { fontFamily: 'System', fontSize: 13, color: '#0369A1', fontWeight: 'bold' },
  dispatchStatusTable: { backgroundColor: '#FEF2F2', padding: 10, borderRadius: 8, marginBottom: 12, borderLeftWidth: 3, borderLeftColor: '#DC2626' },
  dispatchRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  dispatchLabel: { fontSize: 11, fontWeight: 'bold', color: '#991B1B', fontFamily: 'System' },
  dispatchValue: { fontSize: 11, fontWeight: 'bold', color: '#1E293B', fontFamily: 'System' },
  txtContent: { fontFamily: 'System', fontSize: 15, fontWeight: 'bold', color: '#1E293B', lineHeight: 22, marginBottom: 12 },
  attachmentLink: { backgroundColor: '#F1F5F9', padding: 10, borderRadius: 6, marginBottom: 12, borderLeftWidth: 3, borderLeftColor: '#2563EB' },
  txtFileLabel: { fontSize: 11, color: '#000000', fontWeight: 'bold' },
  txtFileName: { fontSize: 13, color: '#2563EB', fontStyle: 'italic' },
  trackingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F8FAFC', borderRadius: 6, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#E2E8F0' },
  txtTrackingMain: { fontFamily: 'System', fontSize: 12, fontWeight: 'bold' },
  txtExpandHint: { fontSize: 11, color: '#000000', fontFamily: 'System' },
  expandBox: { backgroundColor: '#F0FDF4', borderRadius: 6, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#BBF7D0' },
  expandTitle: { fontFamily: 'System', fontSize: 11, fontWeight: 'bold', color: '#166534', marginBottom: 6 },
  expandItem: { fontFamily: 'System', fontSize: 12, color: '#166534', marginBottom: 3 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 10 },
  txtTime: { fontSize: 11, color: '#000000', fontFamily: 'System' },
  btnArchive: { backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, borderWidth: 1, borderColor: '#CBD5E1' },
  btnArchiveText: { color: '#000000', fontSize: 11, fontWeight: 'bold' },
  emptyText: { fontFamily: 'System', color: '#000000', fontStyle: 'italic', textAlign: 'center', padding: 20 }
});

