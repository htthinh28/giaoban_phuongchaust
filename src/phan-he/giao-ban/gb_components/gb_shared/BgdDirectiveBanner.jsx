/**
 * FILE: BgdDirectiveBanner.jsx
 * MÔ TẢ: Banner hiển thị chỉ đạo của BGĐ tại giao diện các Khoa/Phòng.
 * TIÊU CHUẨN: JCI - IPSG.2 (Cải thiện giao tiếp hiệu quả)
 * CẬP NHẬT: Xử lý tương thích File đính kèm (URL/Blob) và Normalize dữ liệu.
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet,
  TouchableOpacity, Alert, Linking, Platform
} from 'react-native';
import { luuDuLieu, layDuLieu } from './TienIchLuuTru.jsx';

const KEY_ACTIVE  = 'CHỈ_ĐẠO_ĐANG_CHẠY';
const KEY_ARCHIVE = 'KHO_LƯU_TRỮ_CHỈ_ĐẠO';

// ── HELPER: Chuẩn hóa dữ liệu để tránh lỗi Undefined/Null ──────────────────
const normalizeDirective = (item) => ({
  ...item,
  // Đảm bảo daXem luôn là mảng, hỗ trợ chuyển đổi từ dữ liệu cũ
  daXem: Array.isArray(item.daXem) ? item.daXem : (item.isRead ? ['(Hệ thống cũ)'] : [])
});

export default function BgdDirectiveBanner({ tenKhoa = 'Chưa xác định', tenKhoaHienTai, variant = 'inline' }) {
  const currentTenKhoa = tenKhoaHienTai || tenKhoa;
  const [directives, setDirectives] = useState([]);
  const isSidebar = variant === 'sidebar';

  // ── 1. POLLING 3s: Tự động cập nhật chỉ đạo mới từ BGĐ ─────────────────────
  useEffect(() => {
    let isMounted = true;

    const fetchDirectives = async () => {
      const raw = await Promise.resolve(layDuLieu(KEY_ACTIVE, []));
      if (!isMounted) return;
      const cleanData = Array.isArray(raw) ? raw.map(normalizeDirective) : [];
      setDirectives(cleanData);
    };

    fetchDirectives();
    const interval = setInterval(fetchDirectives, 3000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // ── 2. XÁC NHẬN ĐÃ XEM (Ghi danh tính Khoa vào mảng daXem) ──────────────────
  const handleMarkAsRead = async (id) => {
    const allActive = await Promise.resolve(layDuLieu(KEY_ACTIVE, []));

    const updated = allActive.map(item => {
      if (item.id !== id) return item;

      const dsDaXem = Array.isArray(item.daXem) ? item.daXem : [];
      if (dsDaXem.includes(currentTenKhoa)) return item;

      return { ...item, daXem: [...dsDaXem, currentTenKhoa] };
    });

    setDirectives(updated.map(normalizeDirective));
    await Promise.resolve(luuDuLieu(KEY_ACTIVE, updated));
  };

  // ── 3. HOÀN TẤT & LƯU TRỮ (Dành cho cấp quản lý khối/khoa) ─────────────────
  const handleComplete = (id) => {
    const runComplete = async () => {
      const allActive = await Promise.resolve(layDuLieu(KEY_ACTIVE, []));
      const allArchive = await Promise.resolve(layDuLieu(KEY_ARCHIVE, []));

      const itemToArchive = allActive.find(i => i.id === id);
      if (!itemToArchive) return;

      const updatedArchive = [{
        ...normalizeDirective(itemToArchive),
        status:      'Đã hoàn thành',
        completedAt:  new Date().toISOString(),
        thoiGianXong: new Date().toLocaleString('vi-VN')
      }, ...allArchive];

      const remaining = allActive.filter(i => i.id !== id);

      await Promise.resolve(luuDuLieu(KEY_ARCHIVE, updatedArchive));
      await Promise.resolve(luuDuLieu(KEY_ACTIVE, remaining));
      setDirectives(remaining.map(normalizeDirective));
    };

    if (Platform.OS === 'web') {
      const ok = globalThis.confirm('Chỉ đạo này đã thực hiện xong?\nHệ thống sẽ gỡ bỏ khỏi màn hình chính và đưa vào kho lưu trữ.');
      if (ok) {
        runComplete();
      }
      return;
    }

    Alert.alert(
      'Xác nhận hoàn tất',
      'Chỉ đạo này đã thực hiện xong?\nHệ thống sẽ gỡ bỏ khỏi màn hình chính và đưa vào kho lưu trữ.',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xác nhận',
          onPress: runComplete
        }
      ]
    );
  };

  // ── 4. XỬ LÝ MỞ TÀI LIỆU ĐÍNH KÈM (Xử lý đa nền tảng) ───────────────────────
  const handleOpenFile = async (fileData) => {
    if (!fileData) return;

    try {
      // Trường hợp 1: Dữ liệu cũ (chỉ lưu tên file hoặc Link URL dạng Text)
      if (typeof fileData === 'string') {
        if (fileData.startsWith('http')) {
          await Linking.openURL(fileData);
        } else {
          Alert.alert('Thông tin tài liệu', `Tên file: ${fileData}\n(Vui lòng liên hệ BGĐ để lấy file cứng)`);
        }
        return;
      }

      // Trường hợp 2: Dữ liệu mới từ DocumentPicker (Object chứa URI)
      if (fileData.uri) {
        // Mở URL trực tiếp (Hỗ trợ Blob URI trên trình duyệt Web và File URI trên Mobile)
        await Linking.openURL(fileData.uri).catch(() => {
          Alert.alert(
            'Lưu ý', 
            `Thiết bị chặn Popup hoặc không có ứng dụng đọc file: ${fileData.name}`
          );
        });
      }
    } catch (error) {
      console.error("Lỗi khi mở file đính kèm:", error);
      Alert.alert('Lỗi', 'Không thể mở tài liệu đính kèm.');
    }
  };

  if (directives.length === 0) return null;

  return (
    <View style={[styles.container, isSidebar && styles.sidebarContainer]}>
      <Text style={[styles.title, isSidebar && styles.sidebarTitle]}>📢 THÔNG TIN CHỈ ĐẠO - ĐIỀU HÀNH</Text>

      {directives.map((item) => {
        const dsDaXem    = Array.isArray(item.daXem) ? item.daXem : [];
        const isReadByMe = dsDaXem.includes(currentTenKhoa);

        return (
          <View key={item.id} style={[styles.dirBox, isReadByMe && styles.dirRead, isSidebar && styles.sidebarDirBox]}>
            <View style={[styles.bodyRow, isSidebar && styles.sidebarBodyRow]}>
              <View style={[styles.mainColumn, isSidebar && styles.sidebarMainColumn]}>
                <View style={styles.infoBox}>
                  <Text style={styles.txtTarget}>📍 Đơn vị: {item.unit}</Text>
                  {dsDaXem.length > 0 && (
                    <Text style={styles.txtTracking}>
                      👁️ {dsDaXem.length} khoa đã xác nhận xem
                    </Text>
                  )}
                </View>
              </View>

              <View style={[styles.sidebarRight, isSidebar && styles.sidebarRightPanel]}>
                <View style={styles.contentRow}>
                  <Text style={[styles.contentText, isReadByMe && styles.contentRead]}>
                    • {item.content}
                  </Text>
                </View>

                {item.file && (
                  <TouchableOpacity
                    onPress={() => handleOpenFile(item.file)}
                    style={styles.btnFile}
                  >
                    <Text style={styles.btnFileText}>
                      📎 {typeof item.file === 'string' ? 'Xem tài liệu' : `Mở tài liệu: ${item.file.name}`}
                    </Text>
                  </TouchableOpacity>
                )}

                <View style={styles.btnGroup}>
                  {!isReadByMe ? (
                    <TouchableOpacity
                      style={styles.btnCheck}
                      onPress={() => handleMarkAsRead(item.id)}
                    >
                      <Text style={styles.btnCheckText}>Xác nhận đã xem</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={styles.txtDoneIcon}>✅ Đã xem</Text>
                  )}

                  <TouchableOpacity
                    style={styles.btnDone}
                    onPress={() => handleComplete(item.id)}
                  >
                    <Text style={styles.btnDoneText}>Xong</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        );
      })}

      <Text style={[styles.footer, isSidebar && styles.sidebarFooter]}>
        (* Các khoa phòng bắt buộc xác nhận đã xem và triển khai thực hiện ngay)
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FEF2F2', padding: 15,
    marginHorizontal: 15, marginTop: 15,
    borderRadius: 12, borderWidth: 2, borderColor: '#DC2626',
    boxShadow: '0px 2px 8px rgba(0,0,0,0.2)', elevation: 4,
  },
  sidebarContainer: {
    marginHorizontal: 0,
    marginTop: 0,
    height: 'auto',
  },
  title: {
    fontFamily: 'System', fontSize: 13,
    fontWeight: '900', color: '#DC2626', marginBottom: 12
  },
  sidebarTitle: {
    fontSize: 14,
    marginBottom: 14,
  },
  dirBox: {
    backgroundColor: '#FFF', padding: 12, borderRadius: 8,
    marginBottom: 10, borderWidth: 1, borderColor: '#FCA5A5'
  },
  sidebarDirBox: {
    padding: 10,
  },
  dirRead: { backgroundColor: '#F8FAFC', borderColor: '#CBD5E1' },
  bodyRow: { flexDirection: 'row', alignItems: 'stretch' },
  sidebarBodyRow: {
    flexDirection: 'column',
  },
  mainColumn: {
    width: '30%',
    minWidth: 190,
    paddingRight: 12,
    justifyContent: 'center'
  },
  sidebarMainColumn: {
    width: '100%',
    minWidth: 0,
    paddingRight: 0,
    marginBottom: 10,
  },
  sidebarRight: {
    flex: 1,
    minWidth: 0,
    borderLeftWidth: 1,
    borderLeftColor: '#E2E8F0',
    paddingLeft: 12,
    justifyContent: 'space-between',
    alignItems: 'stretch'
  },
  sidebarRightPanel: {
    borderLeftWidth: 0,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingLeft: 0,
    paddingTop: 10,
  },
  contentRow: { flexDirection: 'row', marginBottom: 10 },
  contentText: {
    flex: 1, fontFamily: 'System', fontSize: 14,
    color: '#991B1B', fontWeight: 'bold', lineHeight: 20
  },
  contentRead: { color: '#000000', fontWeight: 'normal' },
  infoBox: {
    paddingRight: 6
  },
  btnFile: {
    backgroundColor: '#EFF6FF', padding: 8, borderRadius: 6,
    borderWidth: 1, borderColor: '#BFDBFE',
    alignSelf: 'stretch', marginBottom: 10
  },
  btnFileText: { color: '#1D4ED8', fontSize: 11, fontWeight: 'bold', fontFamily: 'System' },
  txtTarget: {
    fontSize: 11, fontStyle: 'italic',
    color: '#000000', fontWeight: 'bold', fontFamily: 'System'
  },
  txtTracking: { fontSize: 10, color: '#10B981', marginTop: 2, fontFamily: 'System' },
  btnGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap'
  },
  btnCheck: {
    backgroundColor: '#E3007B', paddingHorizontal: 10,
    paddingVertical: 6, borderRadius: 4, marginRight: 8
  },
  btnCheckText: { color: '#FFF', fontSize: 11, fontWeight: 'bold', fontFamily: 'System' },
  txtDoneIcon: { color: '#10B981', fontSize: 11, fontWeight: 'bold', marginRight: 10 },
  btnDone: {
    backgroundColor: '#10B981', paddingHorizontal: 10,
    paddingVertical: 6, borderRadius: 4
  },
  btnDoneText: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
  footer: {
    fontFamily: 'System', fontSize: 10, color: '#EF4444',
    fontStyle: 'italic', marginTop: 5, textAlign: 'right'
  },
  sidebarFooter: {
    textAlign: 'left',
    marginTop: 8,
  },
});
