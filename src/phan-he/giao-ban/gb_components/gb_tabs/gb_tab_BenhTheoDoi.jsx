import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Alert, Platform } from 'react-native';
import { MAU_SAC } from '../../../../cau-hinh/hang-so-he-thong.js';
import { luuDuLieu, layDuLieu } from '../gb_shared/TienIchLuuTru.jsx';
import { archiveBenhTheoDoiCase, readBenhTheoDoiHistory } from '../gb_shared/BenhTheoDoiStore.jsx';
import { DASHBOARD_METRIC_KEY, saveDashboardMetricForDate } from '../gb_shared/DashboardMetricStore.jsx';
import { useGBPhanQuyen } from '../../gb_hooks/gb_hook_PhanQuyen.js';

const STORAGE_KEY = 'PC_DATA_BENH_THEO_DOI';
const SBAR_SECTIONS = [
  { key: 's', letter: 'S', label: 'Situation', subLabel: 'Tình trạng hiện tại' },
  { key: 'b', letter: 'B', label: 'Background', subLabel: 'Bối cảnh' },
  { key: 'a', letter: 'A', label: 'Assessment', subLabel: 'Đánh giá' },
  { key: 'r', letter: 'R', label: 'Recommendation', subLabel: 'Xử trí' },
];

const INITIAL_DATA = [
  {
    id: 'BN01',
    khoa: 'Cấp cứu Sản (CCS-PS)',
    benhNhan: 'Nguyễn Thị A (32T) - P.201',
    chanDoan: 'Thai 32 tuần, dọa sanh non, THA thai kỳ',
    sbar: {
      s: 'Đau trằn bụng dưới, HA tăng 150/95 mmHg.',
      b: 'Con so, quản lý thai nghén tại PC. Nhập viện lúc 23h do đau bụng.',
      a: 'CTC đóng, gò 1-2 cơn/10p. Tim thai 145 l/p.',
      r: 'Đã truyền giảm gò, hạ áp. Chờ kết quả XN tiền sản giật.',
    },
    dienTienMoiNhat:
      'Huyết áp đã ổn định 130/80, bệnh nhân giảm đau bụng, không ra huyết âm đạo.',
    chiDaoBGD:
      'Tiếp tục theo dõi sát dấu hiệu sinh tồn và tim thai. Báo cáo lại sau 2 giờ hoặc khi có bất thường.',
    coDo: true,
    daDuyet: true,
  },
];

export default function GbTabBenhTheoDoi() {
  const { canEdit, isAdmin } = useGBPhanQuyen('BS0106');
  const [listBenh, setListBenh] = useState(INITIAL_DATA);
  const [historyItems, setHistoryItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      const [saved, history] = await Promise.all([
        Promise.resolve(layDuLieu(STORAGE_KEY, INITIAL_DATA)),
        readBenhTheoDoiHistory(),
      ]);
      if (!isMounted) return;
      setListBenh(Array.isArray(saved) ? saved : INITIAL_DATA);
      setHistoryItems(Array.isArray(history) ? history : []);
      setIsLoaded(true);
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    Promise.resolve(luuDuLieu(STORAGE_KEY, listBenh));
  }, [isLoaded, listBenh]);

  useEffect(() => {
    if (!isLoaded) return;
    Promise.resolve(saveDashboardMetricForDate(DASHBOARD_METRIC_KEY.TONG_CA_BENH_THEO_DOI, listBenh.length));
  }, [isLoaded, listBenh.length]);

  const handleUpdateDienTien = (id, text) => {
    setListBenh((prev) => {
      const index = prev.findIndex((item) => item.id === id);
      if (index === -1 || prev[index].dienTienMoiNhat === text) return prev;

      const next = [...prev];
      next[index] = { ...prev[index], dienTienMoiNhat: text };
      return next;
    });
  };

  const handleUpdateChiDao = (id, text) => {
    if (!canEdit) return;

    setListBenh((prev) => {
      const index = prev.findIndex((item) => item.id === id);
      if (index === -1) return prev;

      const current = prev[index];
      const nextCoDo = text.trim().length > 0 && !current.daDuyet;
      if (current.chiDaoBGD === text && current.coDo === nextCoDo) return prev;

      const next = [...prev];
      next[index] = {
        ...current,
        chiDaoBGD: text,
        coDo: nextCoDo,
      };
      return next;
    });
  };

  const handleApprove = (id) => {
    if (!isAdmin) {
      Alert.alert('Từ chối', 'Bạn không có quyền phê duyệt.');
      return;
    }

    const index = listBenh.findIndex((item) => item.id === id);
    if (index === -1) {
      Alert.alert('Lỗi', 'Không tìm thấy hồ sơ bệnh để duyệt.');
      return;
    }

    const benhCanDuyet = listBenh[index];

    if (!(benhCanDuyet.chiDaoBGD || '').trim()) {
      Alert.alert('Thiếu chỉ đạo', 'Vui lòng nhập ý kiến chỉ đạo trước khi duyệt bệnh.');
      return;
    }

    const runApprove = () => {
      const approvedAt = new Date().toISOString();
      setListBenh((prev) => {
        const nextIndex = prev.findIndex((item) => item.id === id);
        if (nextIndex === -1) return prev;

        const current = prev[nextIndex];
        if (current.daDuyet && current.coDo && current.approvedAt === approvedAt) return prev;

        const next = [...prev];
        next[nextIndex] = { ...current, daDuyet: true, coDo: true, approvedAt };
        return next;
      });
    };

    if (Platform.OS === 'web') {
      const ok = globalThis.confirm('Sau khi duyệt, y lệnh sẽ được ban hành chính thức và khóa chỉnh sửa?');
      if (ok) {
        runApprove();
      }
      return;
    }

    Alert.alert('Xác nhận duyệt bệnh', 'Sau khi duyệt, y lệnh sẽ được ban hành chính thức và khóa chỉnh sửa?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'DUYỆT',
        onPress: runApprove,
      },
    ]);
  };

  const handleFinishTracking = (id) => {
    if (!isAdmin) {
      Alert.alert('Từ chối', 'Vui lòng liên hệ trực lãnh đạo để hạ bảng.');
      return;
    }

    const runFinishTracking = async () => {
      const target = listBenh.find((item) => item.id === id);
      if (target) {
        const archived = await archiveBenhTheoDoiCase(target, {
          sourceId: 'BENH_THEO_DOI_TAB',
          sourceLabel: 'Tab bệnh theo dõi',
          status: 'DA_HA_BANG',
        });
        if (archived?.[0]) {
          setHistoryItems((prev) => {
            const next = [archived[0], ...prev.filter((item) => item.fingerprint !== archived[0].fingerprint)];
            return next.sort((left, right) => new Date(right.snapshotAt).getTime() - new Date(left.snapshotAt).getTime());
          });
        }
      }
      setListBenh((prev) => prev.filter((item) => item.id !== id));
    };

    if (Platform.OS === 'web') {
      const ok = globalThis.confirm('Bệnh nhân này đã ổn định, chuyển viện hoặc xuất viện?');
      if (ok) {
        runFinishTracking();
      }
      return;
    }

    Alert.alert('Hạ bảng theo dõi', 'Bệnh nhân này đã ổn định, chuyển viện hoặc xuất viện?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'XÁC NHẬN HẠ BẢNG',
        onPress: () => {
          Promise.resolve(runFinishTracking());
        },
      },
    ]);
  };

  const normalizedSearch = searchText.trim().toLowerCase();

  const filteredActiveList = useMemo(() => {
    if (!normalizedSearch) return listBenh;
    return listBenh.filter((item) => {
      const haystack = [
        item.khoa,
        item.benhNhan,
        item.chanDoan,
        item.dienTienMoiNhat,
        item.chiDaoBGD,
        ...Object.values(item.sbar || {}),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedSearch);
    });
  }, [listBenh, normalizedSearch]);

  const filteredHistoryItems = useMemo(() => {
    const sorted = [...historyItems].sort((left, right) => new Date(right.snapshotAt).getTime() - new Date(left.snapshotAt).getTime());
    if (!normalizedSearch) return sorted;
    return sorted.filter((item) => {
      const haystack = [
        item.sourceLabel,
        item.khoa,
        item.benhNhan,
        item.chanDoan,
        item.dienTienMoiNhat,
        item.chiDaoBGD,
        ...(item.coCanhBao || []),
        ...Object.values(item.sbar || {}),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedSearch);
    });
  }, [historyItems, normalizedSearch]);

  const handleRestoreFromHistory = (item) => {
    const existed = listBenh.some((current) => current.benhNhan === item.benhNhan && current.khoa === item.khoa && current.chanDoan === item.chanDoan);
    if (existed) {
      Alert.alert('Thông báo', 'Bệnh nhân này đã có trên bảng theo dõi hiện tại.');
      return;
    }

    const restoredItem = {
      id: `RESTORE_${Date.now()}`,
      khoa: item.khoa || item.sourceLabel,
      benhNhan: item.benhNhan,
      chanDoan: item.chanDoan,
      sbar: {
        s: item?.sbar?.s || '',
        b: item?.sbar?.b || '',
        a: item?.sbar?.a || '',
        r: item?.sbar?.r || '',
      },
      dienTienMoiNhat: item.dienTienMoiNhat || '',
      chiDaoBGD: item.chiDaoBGD || '',
      coDo: (item.coCanhBao || []).includes('Chỉ đạo khẩn'),
      daDuyet: false,
    };

    setListBenh((prev) => [restoredItem, ...prev]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>DASHBOARD BỆNH NẶNG LÂM SÀNG</Text>
        <Text style={styles.headerSub}>Hội tụ SBAR & Phê duyệt lãnh đạo (Tiêu chuẩn IPSG.2)</Text>
      </View>

      <View style={styles.searchWrap}>
        <TextInput
          style={styles.searchInput}
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Tìm theo tên bệnh nhân, khoa, chẩn đoán, chỉ đạo..."
        />
        <View style={styles.searchStatsRow}>
          <Text style={styles.searchStatsText}>Đang theo dõi: {filteredActiveList.length}</Text>
          <Text style={styles.searchStatsText}>Lịch sử: {filteredHistoryItems.length}</Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {filteredActiveList.length === 0 && (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>Không tìm thấy bệnh nhân đang theo dõi phù hợp điều kiện tra cứu.</Text>
          </View>
        )}

        {filteredActiveList.map((item) => (
          <View key={item.id} style={[styles.sbarCard, item.coDo && styles.cardFlagged]}>
            <View style={styles.sbarHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={styles.tagKhoa}>
                  <Text style={styles.tagText}>{item.khoa}</Text>
                </View>
                {item.coDo && (
                  <View style={styles.flagBox}>
                    <Text style={styles.flagIcon}>🚩</Text>
                    <Text style={styles.flagText}>CHỈ ĐẠO KHẨN</Text>
                  </View>
                )}
              </View>

              {isAdmin && (
                <TouchableOpacity style={styles.btnRemove} onPress={() => handleFinishTracking(item.id)}>
                  <Text style={styles.btnRemoveText}>Hạ bảng</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.patientInfoBox}>
              <Text style={styles.txtPatientName}>{item.benhNhan}</Text>
              <Text style={styles.txtChanDoan}>{item.chanDoan}</Text>
            </View>

            <View style={styles.sbarBody}>
              {SBAR_SECTIONS.map((section) => {
                return (
                  <View key={section.key} style={styles.sbarInputRow}>
                    <Text style={styles.sbarLetter}>{section.letter}</Text>
                    <View style={styles.flexOne}>
                      <Text style={styles.sbarSubLabel}>
                        {section.label} ({section.subLabel})
                      </Text>
                      <Text style={styles.sbarTextOutput}>{item.sbar[section.key]}</Text>
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={styles.divider} />

            <View style={{ paddingHorizontal: 15 }}>
              <Text style={styles.sbarLabel}>DIỄN TIẾN LÂM SÀNG MỚI NHẤT:</Text>
              <TextInput
                style={styles.sbarTextArea}
                multiline
                value={item.dienTienMoiNhat}
                onChangeText={(t) => handleUpdateDienTien(item.id, t)}
                placeholder="Nhập diễn tiến hằng ngày..."
                editable={!item.daDuyet}
              />
            </View>

            <View style={styles.bgdSection}>
              <Text style={styles.sbarLabelPink}>Ý KIẾN CHỈ ĐẠO BAN GIÁM ĐỐC:</Text>
              <TextInput
                style={[styles.sbarTextArea, item.coDo && styles.inputChiDaoActive, item.daDuyet && styles.inputLocked]}
                multiline
                value={item.chiDaoBGD}
                onChangeText={(t) => handleUpdateChiDao(item.id, t)}
                placeholder={canEdit ? 'Nhập chỉ đạo...' : 'Chỉ BGĐ có quyền nhập.'}
                editable={canEdit && !item.daDuyet}
              />

              {!item.daDuyet ? (
                isAdmin && (
                  <TouchableOpacity style={styles.btnApprove} onPress={() => handleApprove(item.id)}>
                    <Text style={styles.btnApproveText}>DUYỆT BỆNH & PHÁT HÀNH CHỈ ĐẠO</Text>
                  </TouchableOpacity>
                )
              ) : (
                <View style={styles.signatureBox}>
                  <Text style={styles.txtSigned}>Đã phê duyệt: {new Date(item.approvedAt || Date.now()).toLocaleDateString('vi-VN')}</Text>
                  <Text style={styles.txtBoss}>BAN GIÁM ĐỐC LÂM SÀNG</Text>
                </View>
              )}
            </View>
          </View>
        ))}

        <View style={styles.historySection}>
          <View style={styles.historyHeader}>
            <Text style={styles.historyTitle}>LỊCH SỬ BỆNH THEO DÕI</Text>
            <Text style={styles.historySubtitle}>Tra cứu lại các ca đã theo dõi từ tab này và từ các khoa đã đồng bộ SBAR.</Text>
          </View>

          {filteredHistoryItems.length === 0 ? (
            <View style={styles.emptyHistoryBox}>
              <Text style={styles.emptyText}>Chưa có lịch sử phù hợp với từ khóa tìm kiếm.</Text>
            </View>
          ) : (
            filteredHistoryItems.map((item) => (
              <View key={item.fingerprint} style={styles.historyCard}>
                <View style={styles.historyRowTop}>
                  <View style={styles.historySourceTag}>
                    <Text style={styles.historySourceText}>{item.sourceLabel}</Text>
                  </View>
                  <Text style={styles.historyTimeText}>{new Date(item.snapshotAt).toLocaleString('vi-VN')}</Text>
                </View>

                <Text style={styles.historyPatientName}>{item.benhNhan}</Text>
                <Text style={styles.historyDiagnosis}>{item.chanDoan || 'Chưa có chẩn đoán'}</Text>
                <Text style={styles.historyMeta}>{item.khoa || 'Chưa rõ khoa'} · Trạng thái: {item.status || 'Đang theo dõi'}</Text>

                {(item.coCanhBao || []).length > 0 ? (
                  <Text style={styles.historyFlags}>{item.coCanhBao.join(' • ')}</Text>
                ) : null}

                {(item.sbar?.s || item.sbar?.b || item.sbar?.a || item.sbar?.r) ? (
                  <View style={styles.historySbarBox}>
                    <Text style={styles.historySbarText}>S: {item.sbar?.s || '...'}</Text>
                    <Text style={styles.historySbarText}>B: {item.sbar?.b || '...'}</Text>
                    <Text style={styles.historySbarText}>A: {item.sbar?.a || '...'}</Text>
                    <Text style={styles.historySbarText}>R: {item.sbar?.r || '...'}</Text>
                  </View>
                ) : null}

                {(item.dienTienMoiNhat || item.chiDaoBGD) ? (
                  <View style={styles.historyNoteBox}>
                    {item.dienTienMoiNhat ? <Text style={styles.historyNoteText}>Diễn tiến: {item.dienTienMoiNhat}</Text> : null}
                    {item.chiDaoBGD ? <Text style={styles.historyNoteText}>Chỉ đạo: {item.chiDaoBGD}</Text> : null}
                  </View>
                ) : null}

                <TouchableOpacity style={styles.btnRestore} onPress={() => handleRestoreFromHistory(item)}>
                  <Text style={styles.btnRestoreText}>Đưa lại lên bảng theo dõi</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4F8' },
  flexOne: { flex: 1 },
  header: { backgroundColor: '#FFF', padding: 20, borderBottomWidth: 3, borderBottomColor: MAU_SAC?.chinh || '#E3007B' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1E293B', textAlign: 'center', fontFamily: 'System' },
  headerSub: { fontSize: 12, color: '#000000', textAlign: 'center', marginTop: 4, fontFamily: 'System' },
  searchWrap: { backgroundColor: '#FFF', paddingHorizontal: 15, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  searchInput: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontFamily: 'System' },
  searchStatsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  searchStatsText: { color: '#475569', fontWeight: '600', fontFamily: 'System' },
  scroll: { padding: 15 },
  sbarCard: { backgroundColor: '#FFF', borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1', marginBottom: 20, overflow: 'hidden' },
  cardFlagged: { borderColor: '#EF4444', borderLeftWidth: 8 },
  sbarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F8FAFC', padding: 12, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  tagKhoa: { backgroundColor: '#E0F2FE', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4 },
  tagText: { color: '#0369A1', fontWeight: 'bold', fontSize: 11, fontFamily: 'System' },
  flagBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, marginLeft: 10 },
  flagIcon: { fontSize: 14, marginRight: 4 },
  flagText: { color: '#B91C1C', fontWeight: 'bold', fontSize: 10, fontFamily: 'System' },
  btnRemove: { backgroundColor: '#F1F5F9', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 4, borderWidth: 1, borderColor: '#CBD5E1' },
  btnRemoveText: { color: '#000000', fontSize: 11, fontWeight: 'bold', fontFamily: 'System' },
  patientInfoBox: { padding: 15 },
  txtPatientName: { fontSize: 18, fontWeight: 'bold', color: '#0F172A', fontFamily: 'System' },
  txtChanDoan: { fontSize: 14, color: '#DC2626', fontWeight: 'bold', marginTop: 4, fontFamily: 'System' },
  sbarBody: { paddingHorizontal: 15 },
  sbarInputRow: { flexDirection: 'row', marginBottom: 12 },
  sbarLetter: { fontSize: 24, fontWeight: '900', color: '#0369A1', width: 35, fontFamily: 'System' },
  sbarSubLabel: { fontSize: 11, color: '#000000', fontStyle: 'italic', fontWeight: 'bold', fontFamily: 'System' },
  sbarTextOutput: { backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 4, padding: 8, fontSize: 14, marginTop: 4, fontFamily: 'System' },
  sbarLabel: { fontSize: 12, fontWeight: 'bold', color: '#000000', marginBottom: 8, fontFamily: 'System' },
  sbarLabelPink: { fontSize: 12, fontWeight: 'bold', color: MAU_SAC?.chinh || '#E3007B', marginBottom: 8, fontFamily: 'System' },
  sbarTextArea: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 10, minHeight: 70, textAlignVertical: 'top', fontFamily: 'System' },
  inputChiDaoActive: { borderColor: '#EF4444', backgroundColor: '#FFF5F5' },
  inputLocked: { backgroundColor: '#F8FAFC', color: '#000000' },
  divider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 15 },
  bgdSection: { padding: 15, backgroundColor: '#FFF0F5', borderTopWidth: 1, borderColor: '#FCE7F3' },
  btnApprove: { backgroundColor: MAU_SAC?.chinh || '#E3007B', paddingVertical: 14, borderRadius: 8, marginTop: 15, alignItems: 'center' },
  btnApproveText: { color: '#FFF', fontWeight: 'bold', fontFamily: 'System' },
  signatureBox: { marginTop: 15, alignItems: 'flex-end' },
  txtSigned: { fontSize: 12, color: '#059669', fontWeight: 'bold', fontFamily: 'System' },
  txtBoss: { fontSize: 12, color: '#000000', fontWeight: 'bold', marginTop: 2, fontFamily: 'System' },
  emptyBox: { padding: 50, alignItems: 'center' },
  emptyText: { color: '#000000', fontStyle: 'italic', fontFamily: 'System' },
  historySection: { marginTop: 10 },
  historyHeader: { marginBottom: 12 },
  historyTitle: { fontSize: 16, fontWeight: '900', color: '#1E293B', fontFamily: 'System' },
  historySubtitle: { marginTop: 4, color: '#475569', fontFamily: 'System' },
  emptyHistoryBox: { backgroundColor: '#FFF', borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', padding: 24, alignItems: 'center' },
  historyCard: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, padding: 14, marginBottom: 12 },
  historyRowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  historySourceTag: { backgroundColor: '#E0F2FE', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  historySourceText: { color: '#0369A1', fontSize: 11, fontWeight: '700', fontFamily: 'System' },
  historyTimeText: { color: '#64748B', fontSize: 11, fontFamily: 'System' },
  historyPatientName: { marginTop: 10, fontSize: 17, fontWeight: '800', color: '#0F172A', fontFamily: 'System' },
  historyDiagnosis: { marginTop: 4, color: '#B91C1C', fontWeight: '700', fontFamily: 'System' },
  historyMeta: { marginTop: 4, color: '#475569', fontFamily: 'System' },
  historyFlags: { marginTop: 8, color: '#7C2D12', fontWeight: '700', fontFamily: 'System' },
  historySbarBox: { marginTop: 10, backgroundColor: '#F8FAFC', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  historySbarText: { color: '#334155', marginBottom: 4, fontFamily: 'System' },
  historyNoteBox: { marginTop: 10, gap: 4 },
  historyNoteText: { color: '#334155', fontFamily: 'System' },
  btnRestore: { marginTop: 12, alignSelf: 'flex-start', backgroundColor: '#E0F2FE', paddingHorizontal: 12, paddingVertical: 9, borderRadius: 8, borderWidth: 1, borderColor: '#7DD3FC' },
  btnRestoreText: { color: '#075985', fontWeight: '700', fontFamily: 'System' },
});

