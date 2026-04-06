import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Platform, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { FONT_CHU, MAU_SAC } from '../../cau-hinh/hang-so-he-thong';
import { tongHopDashboardTheoDoiDinhDuong } from './dd_api';

function showMsg(title, msg) {
  if (Platform.OS === 'web') {
    globalThis.alert(`${title}\n${msg}`);
    return;
  }
  Alert.alert(title, msg);
}

const formatDateInput = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDateTime = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

function SummaryCard({ label, total, note, accent = '#0EA5E9' }) {
  return (
    <View style={[s.summaryCard, { borderTopColor: accent }]}>
      <Text style={s.summaryLabel}>{label}</Text>
      <Text style={[s.summaryValue, { color: accent }]}>{total}</Text>
      <Text style={s.summaryNote}>{note}</Text>
    </View>
  );
}

function SplitStatCard({ title, data, accent = '#0EA5E9' }) {
  return (
    <View style={[s.splitCard, { borderColor: `${accent}40` }]}>
      <Text style={s.splitTitle}>{title}</Text>
      <View style={s.splitRow}>
        <View style={s.splitItem}>
          <Text style={s.splitLabel}>Tổng</Text>
          <Text style={[s.splitValue, { color: accent }]}>{data?.tong || 0}</Text>
        </View>
        <View style={s.splitItem}>
          <Text style={s.splitLabel}>Nội trú</Text>
          <Text style={s.splitValue}>{data?.noiTru || 0}</Text>
        </View>
        <View style={s.splitItem}>
          <Text style={s.splitLabel}>Ngoại trú</Text>
          <Text style={s.splitValue}>{data?.ngoaiTru || 0}</Text>
        </View>
      </View>
    </View>
  );
}

export default function DdTabDashboardTheoDoi() {
  const [tuNgay, setTuNgay] = useState(() => {
    const date = new Date();
    return formatDateInput(new Date(date.getFullYear(), date.getMonth(), 1));
  });
  const [denNgay, setDenNgay] = useState(() => formatDateInput(new Date()));
  const [dashboard, setDashboard] = useState(null);
  const [dangTai, setDangTai] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const taiDashboard = useCallback(async (showError = true) => {
    setDangTai(true);
    try {
      const data = await tongHopDashboardTheoDoiDinhDuong({ tuNgay, denNgay });
      setDashboard(data);
    } catch {
      if (showError) showMsg('Lỗi', 'Không thể tải dashboard theo dõi dinh dưỡng.');
    } finally {
      setDangTai(false);
    }
  }, [tuNgay, denNgay]);

  useEffect(() => {
    taiDashboard(false);
  }, [taiDashboard]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await taiDashboard(false);
    setRefreshing(false);
  }, [taiDashboard]);

  const topKhoa = useMemo(() => (dashboard?.khoaLamSang || []).slice(0, 8), [dashboard]);
  const topMealCodes = useMemo(() => (dashboard?.phanBoSuatAnTheoMa || []).slice(0, 8), [dashboard]);
  const topMealDepartments = useMemo(() => (dashboard?.phanBoSuatAnTheoKhoa || []).slice(0, 8), [dashboard]);
  const topMealPatients = useMemo(() => (dashboard?.phanBoSuatAnTheoNguoiBenh || []).slice(0, 10), [dashboard]);
  const recentPatients = useMemo(() => (dashboard?.nguoiBenhCapThucDon || []).slice(0, 10), [dashboard]);

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={s.scroll}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      <View style={s.heroCard}>
        <View style={s.heroHeader}>
          <View style={s.heroContent}>
            <Text style={s.heroTitle}>Dashboard theo dõi dinh dưỡng</Text>
            <Text style={s.heroText}>Theo dõi luồng người bệnh từ sàng lọc, đánh giá đến cấp thực đơn và tổng suất ăn dinh dưỡng đã cung ứng trong kỳ.</Text>
          </View>
          <TouchableOpacity style={[s.refreshBtn, dangTai && s.disabled]} onPress={() => taiDashboard(true)} disabled={dangTai}>
            <Text style={s.refreshBtnText}>{dangTai ? 'Đang tải...' : 'Làm mới'}</Text>
          </TouchableOpacity>
        </View>

        <View style={s.filterRow}>
          <View style={s.filterCol}>
            <Text style={s.label}>Từ ngày</Text>
            <TextInput style={s.input} value={tuNgay} onChangeText={setTuNgay} placeholder="2026-04-01" />
          </View>
          <View style={s.filterCol}>
            <Text style={s.label}>Đến ngày</Text>
            <TextInput style={s.input} value={denNgay} onChangeText={setDenNgay} placeholder="2026-04-30" />
          </View>
        </View>

        <Text style={s.generatedText}>Cập nhật: {formatDateTime(dashboard?.generatedAt)}</Text>
      </View>

      <View style={s.summaryGrid}>
        <SummaryCard label="Người bệnh đã cấp thực đơn" total={dashboard?.tongQuan?.tongNguoiBenhDuocCapThucDon || 0} note="Dựa trên hồ sơ NCP có mã chế độ ăn và tên thực đơn." accent="#0EA5E9" />
        <SummaryCard label="Tổng suất ăn dinh dưỡng" total={dashboard?.tongQuan?.tongSuatAn || 0} note="Tổng hợp từ phiếu xuất ăn ngày trong kỳ." accent="#10B981" />
        <SummaryCard label="Suất đến khoa lâm sàng" total={dashboard?.tongQuan?.tongSuatAnDenKhoa || 0} note="Số suất đã được phân bổ cụ thể theo khoa trong phiếu xuất ăn." accent="#F59E0B" />
        <SummaryCard label="Suất đến người bệnh" total={dashboard?.tongQuan?.tongSuatAnDenNguoiBenh || 0} note="Số suất đã được phân bổ trực tiếp đến người bệnh." accent="#8B5CF6" />
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>Luồng người bệnh dinh dưỡng</Text>
        <View style={s.stageGrid}>
          <SplitStatCard title="Được sàng lọc" data={dashboard?.tongQuan?.sangLoc} accent="#0EA5E9" />
          <SplitStatCard title="Được đánh giá dinh dưỡng" data={dashboard?.tongQuan?.danhGia} accent="#F59E0B" />
          <SplitStatCard title="Được cấp thực đơn" data={dashboard?.tongQuan?.capThucDon} accent="#10B981" />
        </View>
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>Theo dõi theo khoa lâm sàng</Text>
        <Text style={s.sectionSub}>Số người bệnh theo khoa ở 3 bước: sàng lọc, đánh giá, cấp thực đơn.</Text>
        {topKhoa.length === 0 ? (
          <Text style={s.emptyText}>Chưa có dữ liệu khoa lâm sàng trong khoảng thời gian này.</Text>
        ) : topKhoa.map((item) => (
          <View key={item.khoaPhong} style={s.khoaRow}>
            <View style={s.khoaHeader}>
              <Text style={s.khoaName}>{item.khoaPhong}</Text>
              <Text style={s.khoaTotal}>Sàng lọc {item.sangLoc}</Text>
            </View>
            <View style={s.khoaMetrics}>
              <Text style={s.khoaMetric}>Đánh giá: {item.danhGia}</Text>
              <Text style={s.khoaMetric}>Cấp thực đơn: {item.capThucDon}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>Phân bổ suất ăn theo mã chế độ</Text>
        <Text style={s.sectionSub}>Theo dõi tổng suất ăn đã cấp từ tab Tiết chế - Xuất ăn ngày.</Text>
        {topMealCodes.length === 0 ? (
          <Text style={s.emptyText}>Chưa có phiếu xuất ăn nào trong khoảng thời gian này.</Text>
        ) : topMealCodes.map((item) => (
          <View key={item.maCheDoAn} style={s.mealRow}>
            <Text style={s.mealCode}>{item.maCheDoAn}</Text>
            <View style={s.mealBarTrack}>
              <View style={[s.mealBarFill, { width: `${Math.max(8, Math.round((item.soLuong / Math.max(dashboard?.tongQuan?.tongSuatAn || 1, 1)) * 100))}%` }]} />
            </View>
            <Text style={s.mealValue}>{item.soLuong}</Text>
          </View>
        ))}
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>Suất ăn đã cấp đến khoa lâm sàng</Text>
        <Text style={s.sectionSub}>Chỉ hiển thị các dòng đã được khai báo trực tiếp trên phiếu xuất ăn ngày.</Text>
        {topMealDepartments.length === 0 ? (
          <Text style={s.emptyText}>Chưa có dữ liệu phân bổ suất ăn theo khoa trong giai đoạn này.</Text>
        ) : topMealDepartments.map((item) => (
          <View key={item.khoaPhong} style={s.khoaRow}>
            <View style={s.khoaHeader}>
              <Text style={s.khoaName}>{item.khoaPhong}</Text>
              <Text style={s.khoaTotal}>{item.soSuat} suất</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>Suất ăn đã cấp đến người bệnh</Text>
        <Text style={s.sectionSub}>Truy vết nhanh các người bệnh được cấp suất ăn trực tiếp từ phiếu xuất ăn.</Text>
        {topMealPatients.length === 0 ? (
          <Text style={s.emptyText}>Chưa có dữ liệu phân bổ trực tiếp đến người bệnh trong giai đoạn này.</Text>
        ) : topMealPatients.map((item, index) => (
          <View key={`${item.maBN || item.tenBN}-${index}`} style={s.patientRow}>
            <View style={s.patientMain}>
              <Text style={s.patientName}>{item.tenBN || 'Chưa rõ người bệnh'}</Text>
              <Text style={s.patientMeta}>{item.maBN || 'Không có mã BN'} · {item.khoaPhong}</Text>
            </View>
            <View style={s.patientRight}>
              <Text style={s.patientDiet}>{item.soSuat} suất</Text>
              <Text style={s.patientTime}>{item.ngay || formatDateTime(item.thoiGian)}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>Người bệnh đã cấp thực đơn gần nhất</Text>
        <Text style={s.sectionSub}>Danh sách truy vết nhanh người bệnh đã được đánh giá và gán chế độ ăn.</Text>
        {recentPatients.length === 0 ? (
          <Text style={s.emptyText}>Chưa có hồ sơ cấp thực đơn trong khoảng thời gian đang chọn.</Text>
        ) : recentPatients.map((item) => (
          <View key={item.patientKey} style={s.patientRow}>
            <View style={s.patientMain}>
              <Text style={s.patientName}>{item.tenBN || item.maBN || 'Chưa rõ người bệnh'}</Text>
              <Text style={s.patientMeta}>{item.maBN || 'Không có mã BN'} · {item.khoaPhong} · {item.loaiTiepNhan === 'NOI_TRU' ? 'Nội trú' : 'Ngoại trú'}</Text>
            </View>
            <View style={s.patientRight}>
              <Text style={s.patientDiet}>{item.maCheDoAn || '-'} · {item.tenCheDoAn || '-'}</Text>
              <Text style={s.patientTime}>{formatDateTime(item.thoiGianChiDinh)}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E8F0F7' },
  scroll: { padding: 14, gap: 12 },

  heroCard: {
    backgroundColor: 'rgba(255,255,255,0.68)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',
    padding: 16,
    boxShadow: '0px 14px 38px rgba(15,23,42,0.08)',
    elevation: 4,
  },
  heroHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' },
  heroContent: { flex: 1 },
  heroTitle: { fontFamily: FONT_CHU.chinh, fontSize: 20, fontWeight: '700', color: '#0F172A' },
  heroText: { fontFamily: FONT_CHU.chinh, fontSize: 12, lineHeight: 18, color: '#334155', marginTop: 4 },
  refreshBtn: {
    backgroundColor: MAU_SAC.chinh,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    minWidth: 94,
    alignItems: 'center',
  },
  refreshBtnText: { fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '700', color: '#FFF' },
  disabled: { opacity: 0.6 },

  filterRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  filterCol: { flex: 1 },
  label: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#334155', marginBottom: 4 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.3)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontFamily: FONT_CHU.chinh,
    color: '#0F172A',
  },
  generatedText: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#64748B', marginTop: 10 },

  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  summaryCard: {
    flexGrow: 1,
    minWidth: 180,
    backgroundColor: 'rgba(255,255,255,0.62)',
    borderRadius: 20,
    borderTopWidth: 4,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.52)',
  },
  summaryLabel: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#64748B' },
  summaryValue: { fontFamily: FONT_CHU.chinh, fontSize: 28, fontWeight: '700', marginTop: 6 },
  summaryNote: { fontFamily: FONT_CHU.chinh, fontSize: 11, lineHeight: 16, color: '#475569', marginTop: 6 },

  card: {
    backgroundColor: 'rgba(255,255,255,0.62)',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.52)',
    padding: 14,
    boxShadow: '0px 12px 30px rgba(148,163,184,0.14)',
    elevation: 3,
  },
  sectionTitle: { fontFamily: FONT_CHU.chinh, fontSize: 16, fontWeight: '700', color: '#0F172A' },
  sectionSub: { fontFamily: FONT_CHU.chinh, fontSize: 11, lineHeight: 16, color: '#475569', marginTop: 4, marginBottom: 10 },

  stageGrid: { gap: 10 },
  splitCard: { borderWidth: 1, borderRadius: 18, padding: 12, backgroundColor: '#FFF' },
  splitTitle: { fontFamily: FONT_CHU.chinh, fontSize: 13, fontWeight: '700', color: '#1E293B', marginBottom: 8 },
  splitRow: { flexDirection: 'row', gap: 10 },
  splitItem: { flex: 1, backgroundColor: '#F8FAFC', borderRadius: 14, padding: 10 },
  splitLabel: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#64748B' },
  splitValue: { fontFamily: FONT_CHU.chinh, fontSize: 22, fontWeight: '700', color: '#0F172A', marginTop: 6 },

  khoaRow: { borderWidth: 1, borderColor: 'rgba(148,163,184,0.2)', borderRadius: 16, padding: 12, backgroundColor: '#FFF', marginBottom: 8 },
  khoaHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  khoaName: { fontFamily: FONT_CHU.chinh, fontSize: 13, fontWeight: '700', color: '#0F172A', flex: 1 },
  khoaTotal: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: MAU_SAC.chinh, fontWeight: '700' },
  khoaMetrics: { flexDirection: 'row', gap: 12, marginTop: 8 },
  khoaMetric: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#475569' },

  mealRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  mealCode: { width: 72, fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '700', color: '#0F172A' },
  mealBarTrack: { flex: 1, height: 12, backgroundColor: '#E2E8F0', borderRadius: 999, overflow: 'hidden' },
  mealBarFill: { height: '100%', backgroundColor: '#10B981', borderRadius: 999 },
  mealValue: { width: 44, textAlign: 'right', fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '700', color: '#0F172A' },

  patientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148,163,184,0.16)',
  },
  patientMain: { flex: 1 },
  patientName: { fontFamily: FONT_CHU.chinh, fontSize: 13, fontWeight: '700', color: '#0F172A' },
  patientMeta: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#64748B', marginTop: 4 },
  patientRight: { maxWidth: '48%', alignItems: 'flex-end' },
  patientDiet: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#0F766E', textAlign: 'right' },
  patientTime: { fontFamily: FONT_CHU.chinh, fontSize: 10, color: '#64748B', marginTop: 4, textAlign: 'right' },

  emptyText: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#64748B', lineHeight: 18 },
});