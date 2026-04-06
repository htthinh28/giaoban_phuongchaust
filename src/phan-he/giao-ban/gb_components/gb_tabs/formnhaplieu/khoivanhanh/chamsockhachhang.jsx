import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
// Import hằng số màu sắc và tiện ích lưu trữ
import { MAU_SAC } from '../../../../../../cau-hinh/hang-so-he-thong';
import { luuDuLieu, layDuLieu } from '../../../gb_shared/TienIchLuuTru';
import { saveDashboardMetricsForDate, DASHBOARD_METRIC_KEY } from '../../../gb_shared/DashboardMetricStore';
import {
  HUDDLE_PILLAR_KEY,
  createNotes,
  createSummaryItems,
  saveHuddleSubmissionForDate,
} from '../../../gb_shared/HuddleStore.jsx';

const TEN_PHONG = 'BỘ PHẬN CHĂM SÓC KHÁCH HÀNG';
const STORAGE_KEY = 'DATA_GB_CSKH';

const INITIAL_DATA = {
  nhanSu: '',
  caSanh: '0',
  goiSanh: '0',
  goiKhamThai: '0',
  goiHerCare: '0',
  goiHpv: '0',
  goiManKinh: '0',
  goiTienManKinh: '0',
  goiChiDinhPhuNhu: '0',
  goiTienHonNhan: '0',
  goiTamSoatUtPhuKhoa: '0',
  goiGanMatTuy: '0',
  goiViemGanB: '0',
  goiDaiThaoDuong: '0',
  goiKskToanDien: '0',
  goiKskTongQuat: '0',
  goiUtTieuHoa: '0',
  goiGiaoVien: '0',
  goiDotQuy: '0',
  goiTamSoatNhi: '0',
  roundingText: '',
  suCo: '',
  deXuat: '',
  huddleHighlight: '',
  huddleRisk: '',
  huddleSupport: '',
};

export default function BoPhanCSKH() {
  const [data, setData] = useState(INITIAL_DATA);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      const saved = await Promise.resolve(layDuLieu(STORAGE_KEY, INITIAL_DATA));
      if (!isMounted) return;
      setData(saved && typeof saved === 'object' ? { ...INITIAL_DATA, ...saved } : INITIAL_DATA);
      setIsLoaded(true);
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    Promise.resolve(luuDuLieu(STORAGE_KEY, data));
  }, [data, isLoaded]);

  const updateField = (field, value) => setData((prev) => ({ ...prev, [field]: value }));
  const handleSyncData = async () => {
    try {
      const totalGoiKham = [
        data.goiKhamThai,
        data.goiHerCare,
        data.goiHpv,
        data.goiManKinh,
        data.goiTienManKinh,
        data.goiChiDinhPhuNhu,
        data.goiTienHonNhan,
        data.goiTamSoatUtPhuKhoa,
        data.goiGanMatTuy,
        data.goiViemGanB,
        data.goiDaiThaoDuong,
        data.goiKskToanDien,
        data.goiKskTongQuat,
        data.goiUtTieuHoa,
        data.goiGiaoVien,
        data.goiDotQuy,
        data.goiTamSoatNhi,
      ].reduce((sum, item) => sum + (Number(item) || 0), 0);

      const payload = {
        ...data,
        totalGoiKham,
        capNhatLuc: new Date().toISOString(),
      };
      await Promise.resolve(luuDuLieu(STORAGE_KEY, payload));
      await saveDashboardMetricsForDate({
        [DASHBOARD_METRIC_KEY.GOI_SANH_CSKH]: Number(data.goiSanh) || 0,
        [DASHBOARD_METRIC_KEY.GOI_KHAM_CSKH]: totalGoiKham,
        [DASHBOARD_METRIC_KEY.TONG_GOI_SANH]: Number(data.goiSanh) || 0,
        [DASHBOARD_METRIC_KEY.TONG_GOI_KHAM]: totalGoiKham,
      });
      await saveHuddleSubmissionForDate({
        departmentId: 'CHAM_SOC_KHACH_HANG',
        departmentName: 'Bộ phận Chăm sóc khách hàng',
        pillarKey: HUDDLE_PILLAR_KEY.DOANH_THU_TANG_TRUONG,
        title: 'Báo cáo doanh thu và tăng trưởng từ CSKH',
        reportedAt: payload.capNhatLuc,
        summaryItems: createSummaryItems([
          { label: 'Ca sanh ghi nhận', value: (Number(data.caSanh) || 0).toLocaleString('vi-VN') },
          { label: 'Gói sanh', value: (Number(data.goiSanh) || 0).toLocaleString('vi-VN') },
          { label: 'Tổng gói khám bán ra', value: totalGoiKham.toLocaleString('vi-VN') },
          { label: 'Phản hồi cần xử lý', value: data.suCo ? 'Có' : 'Không', tone: data.suCo ? 'danger' : '' },
        ]),
        notes: createNotes([
          data.huddleHighlight ? `Nội dung nổi bật Huddle: ${data.huddleHighlight}` : '',
          data.huddleRisk ? `Rủi ro / tồn đọng cần theo dõi: ${data.huddleRisk}` : '',
          data.huddleSupport ? `Đề xuất / hỗ trợ cần điều phối: ${data.huddleSupport}` : '',
        ]),
        sourcePayload: payload,
      });
      Alert.alert('Thông báo', 'Dữ liệu CSKH đã được chốt và đồng bộ lên Dashboard!');
    } catch (_error) {
      Alert.alert('Lỗi', 'Không thể lưu số liệu gói sanh lên dashboard.');
    }
  };

  // Render một ô nhập số cho gọn giao diện
  const RenderStatInput = (label, field) => (
    <View style={styles.statBox}>
      <Text style={styles.subLabel}>{label}</Text>
      <TextInput 
        style={styles.inputNum} 
        keyboardType="numeric" 
        value={data[field]} 
        onChangeText={t => updateField(field, t)} 
      />
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>BÁO CÁO: {TEN_PHONG}</Text>
      </View>

      {/* I. NHÂN SỰ */}
      <View style={styles.card}>
        <Text style={styles.label}>I. NHÂN SỰ TRUC / PHAN CONG:</Text>
        <TextInput 
          style={styles.inputSmall} 
          value={data.nhanSu} 
          onChangeText={t => updateField('nhanSu', t)} 
          placeholder="Nhập tên nhân sự trực chính..." 
        />
      </View>

      {/* II. CA SANH & GÓI SẢN KHOA */}
      <View style={[styles.card, { borderColor: '#DBEAFE' }]}>
        <Text style={[styles.label, { color: '#0369A1' }]}>II. CA SANH & GÓI SẢN KHOA:</Text>
        <View style={styles.gridRow}>
          {RenderStatInput("Ca sanh", "caSanh")}
          {RenderStatInput("Gói sanh", "goiSanh")}
          {RenderStatInput("Gói khám thai", "goiKhamThai")}
        </View>
      </View>

      {/* III. GÓI KSK - PHỤ KHOA */}
      <View style={[styles.card, { borderColor: '#FCE7F3' }]}>
        <Text style={[styles.label, { color: '#BE123C' }]}>III. GÓI KSK - PHỤ KHOA:</Text>
        <View style={styles.gridRow}>
          {RenderStatInput("HerCare/Nhũ", "goiHerCare")}
          {RenderStatInput("HPV (+)", "goiHpv")}
          {RenderStatInput("Mãn kinh", "goiManKinh")}
        </View>
        <View style={styles.gridRow}>
          {RenderStatInput("Tiền mãn kinh", "goiTienManKinh")}
          {RenderStatInput("Chỉ định Phụ-Nhũ", "goiChiDinhPhuNhu")}
          {RenderStatInput("Tiền hôn nhân", "goiTienHonNhan")}
        </View>
        <View style={styles.gridRow}>
          {RenderStatInput("Tầm soát UT Phụ khoa", "goiTamSoatUtPhuKhoa")}
        </View>
      </View>

      {/* IV. GÓI KSK - ĐA KHOA */}
      <View style={[styles.card, { borderColor: '#FEF3C7' }]}>
        <Text style={[styles.label, { color: '#B45309' }]}>IV. GÓI KSK - ĐA KHOA:</Text>
        <View style={styles.gridRow}>
          {RenderStatInput("Gan-Mật-Tụy", "goiGanMatTuy")}
          {RenderStatInput("Viêm gan B", "goiViemGanB")}
          {RenderStatInput("Đái tháo đường", "goiDaiThaoDuong")}
        </View>
        <View style={styles.gridRow}>
          {RenderStatInput("KSK Toàn diện", "goiKskToanDien")}
          {RenderStatInput("KSK Tổng quát", "goiKskTongQuat")}
          {RenderStatInput("UT Tiêu hóa", "goiUtTieuHoa")}
        </View>
        <View style={styles.gridRow}>
          {RenderStatInput("Giáo viên", "goiGiaoVien")}
          {RenderStatInput("Đột quỵ", "goiDotQuy")}
        </View>
      </View>

      {/* V. GÓI KSK - NHI */}
      <View style={[styles.card, { borderColor: '#DCFCE7' }]}>
        <Text style={[styles.label, { color: '#166534' }]}>V. GÓI KSK - NHI:</Text>
        <View style={styles.gridRow}>
          {RenderStatInput("Tầm soát Nhi (BLVP)", "goiTamSoatNhi")}
        </View>
      </View>

      {/* VI. ROUNDING KHÁCH HÀNG (FREE TEXT) */}
      <View style={[styles.card, { borderColor: MAU_SAC?.chinh || '#E3007B', borderLeftWidth: 5 }]}>
        <Text style={[styles.label, { color: MAU_SAC?.chinh || '#E3007B' }]}>VI. ROUNDING KHÁCH HÀNG (Y KIẾN / PHẢN HỒI):</Text>
        <TextInput 
          style={styles.inputArea} 
          multiline 
          value={data.roundingText} 
          onChangeText={t => updateField('roundingText', t)} 
          placeholder="Nhập ghi chú Rounding, phản hồi khách hàng tại buồng/phòng..." 
        />
      </View>

      {/* VII. SỰ CỐ & ĐỀ XUẤT */}
      <View style={styles.card}>
        <Text style={styles.label}>VII. SỰ CỐ / ĐỀ XUẤT PHÁT SINH:</Text>
        <TextInput 
          style={styles.inputAreaSmall} 
          multiline 
          value={data.suCo} 
          onChangeText={t => updateField('suCo', t)} 
          placeholder="Các sự cố vận hành trong ca trực..." 
        />
      </View>

      <View style={[styles.card, styles.huddleCard]}>
        <Text style={[styles.label, styles.huddleLabel]}>VIII. HUDDLE TẬP ĐOÀN - TRỤ CỘT DOANH THU VÀ TĂNG TRƯỞNG</Text>
        <TextInput
          style={styles.huddleInput}
          multiline
          value={data.huddleHighlight}
          onChangeText={t => updateField('huddleHighlight', t)}
          placeholder="Nội dung nổi bật cần báo cáo lên Huddle tập đoàn..."
        />
        <TextInput
          style={[styles.huddleInput, { marginTop: 10 }]}
          multiline
          value={data.huddleRisk}
          onChangeText={t => updateField('huddleRisk', t)}
          placeholder="Rủi ro / tồn đọng cần theo dõi trên Huddle..."
        />
        <TextInput
          style={[styles.huddleInput, { marginTop: 10 }]}
          multiline
          value={data.huddleSupport}
          onChangeText={t => updateField('huddleSupport', t)}
          placeholder="Đề xuất / hỗ trợ cần BGĐ hoặc liên phòng phối hợp..."
        />
      </View>

      <TouchableOpacity 
        style={styles.btnSave} 
        onPress={handleSyncData}
      >
        <Text style={styles.btnText}>LƯU & ĐỒNG BỘ HUDDLE</Text>
      </TouchableOpacity>
      
      <View style={{ height: 50 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 15 },
  header: { borderBottomWidth: 2, borderBottomColor: MAU_SAC?.chinh || '#E3007B', paddingBottom: 10, marginBottom: 20 },
  title: { fontSize: 16, fontWeight: 'bold', color: '#1E293B', fontFamily: 'System' },
  card: { backgroundColor: '#FFF', padding: 15, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 15, elevation: 2 },
  label: { fontSize: 13, fontWeight: 'bold', color: '#000000', marginBottom: 12, fontFamily: 'System', textTransform: 'uppercase' },
  subLabel: { fontSize: 11, color: '#000000', marginBottom: 5, fontFamily: 'System', textAlign: 'center' },
  gridRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  statBox: { flex: 1, alignItems: 'center' },
  inputSmall: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 10, backgroundColor: '#F1F5F9', fontSize: 14, fontFamily: 'System' },
  inputNum: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 8, textAlign: 'center', backgroundColor: '#F8FAFC', fontSize: 15, fontWeight: 'bold', width: '100%', color: '#0F172A' },
  inputArea: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 12, minHeight: 120, textAlignVertical: 'top', backgroundColor: '#FDF2F8', fontSize: 14, fontFamily: 'System', color: '#1E293B' },
  inputAreaSmall: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 10, minHeight: 80, textAlignVertical: 'top', backgroundColor: '#F1F5F9', fontSize: 14, fontFamily: 'System' },
  huddleCard: { borderColor: '#F9A8D4', backgroundColor: '#FFF7FB' },
  huddleLabel: { color: MAU_SAC?.chinh || '#E3007B' },
  huddleInput: { borderWidth: 1, borderColor: '#F9A8D4', borderRadius: 8, padding: 12, minHeight: 84, textAlignVertical: 'top', backgroundColor: '#FFF', fontSize: 14, fontFamily: 'System' },
  btnSave: { backgroundColor: MAU_SAC?.chinh || '#E3007B', padding: 16, borderRadius: 8, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, elevation: 3 },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 15, fontFamily: 'System' }
});
