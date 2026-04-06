import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { FONT_CHU, MAU_SAC } from '../../cau-hinh/hang-so-he-thong';
import {
  layDanhSachBaoCaoChatLuongDinhDuong,
  luuBaoCaoChatLuongDinhDuong,
  tongHopChatLuongDinhDuong,
} from './dd_api';

function showMsg(title, msg) {
  if (Platform.OS === 'web') {
    globalThis.alert(`${title}\n${msg}`);
    return;
  }
  Alert.alert(title, msg);
}

function isoDate(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

const BO_LOC_MAC_DINH = {
  tuNgay: isoDate(-29),
  denNgay: isoDate(0),
  kyBaoCao: `Tháng ${String(new Date().getMonth() + 1).padStart(2, '0')}/${new Date().getFullYear()}`,
};

const TIEU_CHI_CHAT_LUONG = [
  { id: 'BYT_01', nhom: 'BYT', ten: 'Sàng lọc dinh dưỡng trong 24 giờ đầu', mucTieu: '>= 95%', metricKey: 'screening24h', nguon: 'Sàng lọc tự động' },
  { id: 'BYT_02', nhom: 'BYT', ten: 'Hội chẩn dinh dưỡng trong 24 giờ với ca nguy cơ cao', mucTieu: '>= 90%', metricKey: 'highRiskConsult24h', nguon: 'Sàng lọc + Hội chẩn' },
  { id: 'BYT_03', nhom: 'BYT', ten: 'Đánh giá lại và theo dõi đáp ứng can thiệp', mucTieu: '>= 90%', metricKey: 'reassessmentHighRisk', nguon: 'Sàng lọc + NCP' },
  { id: 'BYT_04', nhom: 'BYT', ten: 'Chỉ định chế độ ăn theo mã BYT/QĐ 4930 đầy đủ', mucTieu: '>= 95%', metricKey: 'dietCodeCompliance', nguon: 'NCP' },
  { id: 'BYT_05', nhom: 'BYT', ten: 'Kiểm thực, lưu mẫu và ATTP đạt chuẩn', mucTieu: '= 100%', metricKey: 'foodSafetyCompliance', nguon: 'ATTP / tiết chế' },
  { id: 'JCI_01', nhom: 'JCI v8', ten: 'Định danh người bệnh bằng tối thiểu 2 yếu tố', mucTieu: '>= 98%', metricKey: 'patientIdentification', nguon: 'Sàng lọc + NCP' },
  { id: 'JCI_02', nhom: 'JCI v8', ten: 'Hồ sơ chỉ định dinh dưỡng đầy đủ và phối hợp liên chuyên khoa', mucTieu: '>= 90%', metricKey: 'ncpCompleteness', nguon: 'NCP' },
  { id: 'JCI_03', nhom: 'JCI v8', ten: 'Suất ăn điều trị cấp phát đúng giờ và an toàn', mucTieu: '>= 98%', metricKey: 'mealDeliveryOnTime', nguon: 'Báo cáo hoạt động' },
  { id: 'JCI_04', nhom: 'JCI v8', ten: 'Hài lòng người bệnh/người nhà về dịch vụ dinh dưỡng', mucTieu: '>= 90%', metricKey: 'patientSatisfaction', nguon: 'Báo cáo hoạt động' },
  { id: 'JCI_05', nhom: 'JCI v8', ten: 'Đào tạo cập nhật năng lực nhân viên', mucTieu: '>= 95%', metricKey: 'staffTraining', nguon: 'Báo cáo hoạt động' },
  { id: 'JCI_06', nhom: 'JCI v8', ten: 'CAPA khép kín cho mọi điểm không phù hợp', mucTieu: '= 100%', metricKey: 'capaClosure', nguon: 'Hoạt động dinh dưỡng' },
  { id: 'QL_01', nhom: 'Quản trị', ten: 'Quy chế hoạt động dinh dưỡng còn hiệu lực', mucTieu: 'Đạt', evidenceKey: 'policyApproved', nguon: 'Checklist quản lý hoạt động' },
  { id: 'QL_02', nhom: 'Quản trị', ten: 'SOP sàng lọc - hội chẩn - cấp phát suất ăn được cập nhật', mucTieu: 'Đạt', evidenceKey: 'sopUpdated', nguon: 'Checklist quản lý hoạt động' },
  { id: 'QL_03', nhom: 'Quản trị', ten: 'Phân công vai trò rõ giữa khoa lâm sàng, tiết chế, nhà bếp', mucTieu: 'Đạt', evidenceKey: 'roleAssigned', nguon: 'Checklist quản lý hoạt động' },
  { id: 'QL_04', nhom: 'Quản trị', ten: 'Có xử trí sự cố và cơ chế cải tiến liên tục', mucTieu: 'Đạt', evidenceKey: 'incidentResponse', nguon: 'Checklist quản lý hoạt động' },
];

function taoTrangThaiCriterion(item, dashboard) {
  if (!dashboard) return { status: 'missing', chiTiet: 'Chưa tổng hợp', giaTri: null };
  if (item.metricKey) {
    const metric = dashboard.metrics?.[item.metricKey];
    return {
      status: metric?.status || 'missing',
      chiTiet: metric?.value === null || metric?.value === undefined
        ? 'Chưa đủ dữ liệu'
        : `${metric.value}${metric.unit || '%'}${metric.numerator !== null && metric.numerator !== undefined && metric.denominator ? ` (${metric.numerator}/${metric.denominator})` : ''}`,
      giaTri: metric?.value ?? null,
    };
  }
  const passed = dashboard.evidence?.[item.evidenceKey];
  return {
    status: passed === null || passed === undefined ? 'missing' : passed ? 'good' : 'danger',
    chiTiet: passed === null || passed === undefined ? 'Chưa ghi nhận minh chứng' : passed ? 'Đã có minh chứng' : 'Chưa đạt / cần cập nhật',
    giaTri: passed,
  };
}

export default function DdTabQuanLyChatLuong() {
  const [boLoc, setBoLoc] = useState(BO_LOC_MAC_DINH);
  const [form, setForm] = useState({
    tenDotDanhGia: 'Đánh giá chất lượng dinh dưỡng',
    nguoiDanhGia: '',
    nguoiPhuTrach: '',
    hanHoanThanh: '',
    phanTichNguyenNhan: '',
    hanhDongCaiTien: '',
    ketLuanLanhDao: '',
    minhChungBoSung: '',
  });
  const [dashboard, setDashboard] = useState(null);
  const [lichSu, setLichSu] = useState([]);
  const [dangTongHop, setDangTongHop] = useState(false);
  const [dangLuu, setDangLuu] = useState(false);
  const [dangTai, setDangTai] = useState(false);

  const capNhatBoLoc = (key, value) => setBoLoc((prev) => ({ ...prev, [key]: value }));
  const capNhatForm = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const tongHop = async () => {
    setDangTongHop(true);
    try {
      const data = await tongHopChatLuongDinhDuong(boLoc);
      setDashboard(data);
    } catch {
      showMsg('Lỗi', 'Không thể tổng hợp dữ liệu chất lượng dinh dưỡng.');
    } finally {
      setDangTongHop(false);
    }
  };

  const taiLichSu = async () => {
    setDangTai(true);
    try {
      const ds = await layDanhSachBaoCaoChatLuongDinhDuong();
      const sorted = (ds || []).sort((a, b) => new Date(b.thoiGian || 0) - new Date(a.thoiGian || 0));
      setLichSu(sorted.slice(0, 10));
    } catch {
      showMsg('Lỗi', 'Không thể tải lịch sử báo cáo chất lượng.');
    } finally {
      setDangTai(false);
    }
  };

  useEffect(() => {
    const khoiTao = async () => {
      setDangTongHop(true);
      setDangTai(true);
      try {
        const [dashboardData, lichSuData] = await Promise.all([
          tongHopChatLuongDinhDuong(BO_LOC_MAC_DINH),
          layDanhSachBaoCaoChatLuongDinhDuong(),
        ]);
        setDashboard(dashboardData);
        const sorted = (lichSuData || []).sort((a, b) => new Date(b.thoiGian || 0) - new Date(a.thoiGian || 0));
        setLichSu(sorted.slice(0, 10));
      } catch {
        showMsg('Lỗi', 'Không thể khởi tạo dữ liệu chất lượng dinh dưỡng.');
      } finally {
        setDangTongHop(false);
        setDangTai(false);
      }
    };

    khoiTao();
  }, []);

  const danhSachTieuChi = useMemo(() => TIEU_CHI_CHAT_LUONG.map((item) => ({
    ...item,
    ketQua: taoTrangThaiCriterion(item, dashboard),
  })), [dashboard]);

  const tongTieuChiDat = useMemo(() => danhSachTieuChi.filter((item) => item.ketQua.status === 'good').length, [danhSachTieuChi]);

  const luuBaoCao = async () => {
    if (!dashboard) {
      showMsg('Thiếu dữ liệu', 'Vui lòng tổng hợp báo cáo tự động trước khi lưu.');
      return;
    }
    if (!form.nguoiDanhGia || !form.nguoiPhuTrach) {
      showMsg('Thiếu thông tin', 'Vui lòng nhập người đánh giá và người phụ trách cải tiến.');
      return;
    }

    setDangLuu(true);
    try {
      await luuBaoCaoChatLuongDinhDuong({
        ...boLoc,
        ...form,
        tongHopTuDong: dashboard,
        tongTieuChiDat: `${tongTieuChiDat}/${danhSachTieuChi.length}`,
        mucDoTongThe: dashboard.mucDoTongThe,
        tieuChiDanhGia: danhSachTieuChi,
        thoiGian: new Date().toISOString(),
      });
      showMsg('Thành công', 'Đã lưu báo cáo quản lý chất lượng dinh dưỡng.');
      taiLichSu();
    } catch {
      showMsg('Lỗi', 'Không thể lưu báo cáo chất lượng.');
    } finally {
      setDangLuu(false);
    }
  };

  const tongHopCards = dashboard ? [
    { id: 'score', nhan: 'Điểm chất lượng', giaTri: dashboard.overallScore !== null ? `${dashboard.overallScore}/100` : 'Chưa có', sub: dashboard.mucDoTongThe.nhan },
    { id: 'criteria', nhan: 'Tiêu chí đạt', giaTri: `${tongTieuChiDat}/${danhSachTieuChi.length}`, sub: 'BYT + JCI v8 + quản trị' },
    { id: 'patients', nhan: 'Người bệnh có dữ liệu', giaTri: `${dashboard.counts.soNguoiBenh}`, sub: 'Từ sàng lọc/NCP/hội chẩn' },
    { id: 'meals', nhan: 'Tổng suất ăn', giaTri: `${dashboard.counts.tongSuatAn}`, sub: `${dashboard.counts.soPhieuXuatAn} phiếu xuất ăn` },
  ] : [];

  return (
    <ScrollView style={s.container} contentContainerStyle={s.scroll}>
      <Text style={s.pageTitle}>Quản lý chất lượng dinh dưỡng</Text>
      <Text style={s.pageSub}>Bảng điều hành chất lượng mới cho hoạt động dinh dưỡng, tự động tổng hợp dữ liệu từ sàng lọc, NCP, hội chẩn, tiết chế, ATTP và quản lý hoạt động để bám sát Bộ Y tế và JCI phiên bản 8.</Text>

      <View style={s.heroCard}>
        <View style={s.heroRow}>
          <View style={s.heroMain}>
            <Text style={s.heroTitle}>Tổng hợp chất lượng tự động</Text>
            <Text style={s.heroText}>Cơ chế này tự thu thập số liệu từ hoạt động dinh dưỡng hiện có, giảm nhập tay và biến dữ liệu vận hành thành tiêu chí chất lượng theo kỳ đánh giá.</Text>
          </View>
          <View style={[s.badge, dashboard ? s[`badge_${dashboard.mucDoTongThe.tone}`] : s.badge_missing]}>
            <Text style={[s.badgeText, dashboard ? s[`badgeText_${dashboard.mucDoTongThe.tone}`] : s.badgeText_missing]}>{dashboard?.mucDoTongThe?.nhan || 'Chưa tổng hợp'}</Text>
          </View>
        </View>

        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.labelLight}>Từ ngày</Text>
            <TextInput style={s.inputHero} value={boLoc.tuNgay} onChangeText={(v) => capNhatBoLoc('tuNgay', v)} placeholder="2026-03-01" />
          </View>
          <View style={s.col}>
            <Text style={s.labelLight}>Đến ngày</Text>
            <TextInput style={s.inputHero} value={boLoc.denNgay} onChangeText={(v) => capNhatBoLoc('denNgay', v)} placeholder="2026-03-31" />
          </View>
          <View style={s.col}>
            <Text style={s.labelLight}>Kỳ báo cáo</Text>
            <TextInput style={s.inputHero} value={boLoc.kyBaoCao} onChangeText={(v) => capNhatBoLoc('kyBaoCao', v)} placeholder="Tháng 03/2026" />
          </View>
        </View>

        <View style={s.actionRowTop}>
          <TouchableOpacity style={[s.primaryBtn, dangTongHop && s.disabled]} onPress={tongHop} disabled={dangTongHop}>
            <Text style={s.primaryBtnText}>{dangTongHop ? 'Đang tổng hợp...' : 'Tổng hợp tự động'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.secondaryBtn, dangTai && s.disabled]} onPress={taiLichSu} disabled={dangTai}>
            <Text style={s.secondaryBtnText}>{dangTai ? 'Đang tải...' : 'Tải lịch sử báo cáo'}</Text>
          </TouchableOpacity>
        </View>

        {dashboard && (
          <Text style={s.heroFoot}>Lần tổng hợp gần nhất: {new Date(dashboard.generatedAt).toLocaleString('vi-VN')}</Text>
        )}
      </View>

      {dashboard && (
        <View style={s.cardsWrap}>
          {tongHopCards.map((item) => (
            <View key={item.id} style={s.summaryCard}>
              <Text style={s.summaryLabel}>{item.nhan}</Text>
              <Text style={s.summaryValue}>{item.giaTri}</Text>
              <Text style={s.summarySub}>{item.sub}</Text>
            </View>
          ))}
        </View>
      )}

      {dashboard && (
        <View style={s.card}>
          <Text style={s.cardTitle}>Nguồn dữ liệu tự động</Text>
          <View style={s.dataGrid}>
            <View style={s.dataCell}><Text style={s.dataHead}>Sàng lọc</Text><Text style={s.dataBody}>{dashboard.counts.soBanGhiSangLoc} bản ghi</Text></View>
            <View style={s.dataCell}><Text style={s.dataHead}>Ca nguy cơ cao</Text><Text style={s.dataBody}>{dashboard.counts.soCaNguyCoCao} ca</Text></View>
            <View style={s.dataCell}><Text style={s.dataHead}>NCP</Text><Text style={s.dataBody}>{dashboard.counts.soBanGhiNcp} chỉ định</Text></View>
            <View style={s.dataCell}><Text style={s.dataHead}>Hội chẩn</Text><Text style={s.dataBody}>{dashboard.counts.soHoiChan} yêu cầu</Text></View>
            <View style={s.dataCell}><Text style={s.dataHead}>ATTP</Text><Text style={s.dataBody}>{dashboard.counts.soBienBanAnToan} biên bản</Text></View>
            <View style={s.dataCell}><Text style={s.dataHead}>Hoạt động</Text><Text style={s.dataBody}>{dashboard.counts.soBaoCaoHoatDong} báo cáo</Text></View>
          </View>
        </View>
      )}

      <View style={s.card}>
        <Text style={s.cardTitle}>Ma trận tiêu chí chất lượng theo Bộ Y tế và JCI v8</Text>
        {danhSachTieuChi.map((item) => (
          <View key={item.id} style={s.criteriaRow}>
            <View style={s.criteriaMain}>
              <View style={s.criteriaHeadRow}>
                <Text style={s.criteriaCode}>{item.id}</Text>
                <Text style={s.criteriaGroup}>{item.nhom}</Text>
              </View>
              <Text style={s.criteriaName}>{item.ten}</Text>
              <Text style={s.criteriaMeta}>Mục tiêu: {item.mucTieu} · Nguồn: {item.nguon}</Text>
            </View>
            <View style={[s.criteriaBadge, s[`criteriaBadge_${item.ketQua.status}`]]}>
              <Text style={[s.criteriaBadgeText, s[`criteriaBadgeText_${item.ketQua.status}`]]}>
                {item.ketQua.status === 'good' ? 'Đạt' : item.ketQua.status === 'warning' ? 'Theo dõi' : item.ketQua.status === 'danger' ? 'Không đạt' : 'Thiếu dữ liệu'}
              </Text>
              <Text style={s.criteriaValue}>{item.ketQua.chiTiet}</Text>
            </View>
          </View>
        ))}
      </View>

      {dashboard && (
        <View style={s.card}>
          <Text style={s.cardTitle}>Khuyến nghị cải tiến tự động</Text>
          {dashboard.recommendations.length > 0 ? dashboard.recommendations.map((item, idx) => (
            <View key={`${item}-${idx}`} style={s.recRow}>
              <View style={s.recDot} />
              <Text style={s.recText}>{item}</Text>
            </View>
          )) : <Text style={s.emptyHint}>Tất cả chỉ số đang đạt chuẩn, tiếp tục duy trì chu kỳ giám sát.</Text>}
        </View>
      )}

      <View style={s.card}>
        <Text style={s.cardTitle}>Biên bản cải tiến chất lượng</Text>
        <Text style={s.label}>Tên đợt đánh giá</Text>
        <TextInput style={s.input} value={form.tenDotDanhGia} onChangeText={(v) => capNhatForm('tenDotDanhGia', v)} />
        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.label}>Người đánh giá</Text>
            <TextInput style={s.input} value={form.nguoiDanhGia} onChangeText={(v) => capNhatForm('nguoiDanhGia', v)} placeholder="CNDD / QLCL" />
          </View>
          <View style={s.col}>
            <Text style={s.label}>Người phụ trách cải tiến</Text>
            <TextInput style={s.input} value={form.nguoiPhuTrach} onChangeText={(v) => capNhatForm('nguoiPhuTrach', v)} placeholder="Trưởng khoa / tổ dinh dưỡng" />
          </View>
        </View>
        <Text style={s.label}>Hạn hoàn thành</Text>
        <TextInput style={s.input} value={form.hanHoanThanh} onChangeText={(v) => capNhatForm('hanHoanThanh', v)} placeholder="15/04/2026" />
        <Text style={s.label}>Phân tích nguyên nhân gốc</Text>
        <TextInput style={[s.input, s.multi]} multiline value={form.phanTichNguyenNhan} onChangeText={(v) => capNhatForm('phanTichNguyenNhan', v)} placeholder="Nêu rõ nguyên nhân hệ thống, quy trình, nhân lực, dữ liệu..." />
        <Text style={s.label}>Hành động cải tiến ưu tiên</Text>
        <TextInput style={[s.input, s.multi]} multiline value={form.hanhDongCaiTien} onChangeText={(v) => capNhatForm('hanhDongCaiTien', v)} placeholder="Các hành động khắc phục/phòng ngừa, mốc thời gian, đầu ra cần đạt..." />
        <Text style={s.label}>Kết luận lãnh đạo / tiểu ban dinh dưỡng</Text>
        <TextInput style={[s.input, s.multi]} multiline value={form.ketLuanLanhDao} onChangeText={(v) => capNhatForm('ketLuanLanhDao', v)} placeholder="Kết luận đánh giá, mức ưu tiên, quyết nghị hỗ trợ liên khoa..." />
        <Text style={s.label}>Minh chứng bổ sung</Text>
        <TextInput style={s.input} value={form.minhChungBoSung} onChangeText={(v) => capNhatForm('minhChungBoSung', v)} placeholder="Biên bản, dashboard, ảnh, mã hồ sơ..." />

        <View style={s.actionRowBottom}>
          <TouchableOpacity style={[s.primaryBtn, dangLuu && s.disabled]} onPress={luuBaoCao} disabled={dangLuu}>
            <Text style={s.primaryBtnText}>{dangLuu ? 'Đang lưu...' : 'Lưu báo cáo chất lượng'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {lichSu.length > 0 && (
        <View style={s.card}>
          <Text style={s.cardTitle}>Lịch sử báo cáo chất lượng gần đây</Text>
          {lichSu.map((item, idx) => (
            <View key={item.id || `${item.kyBaoCao}-${idx}`} style={s.historyRow}>
              <View style={s.historyTop}>
                <Text style={s.historyHead}>{item.tenDotDanhGia || 'Báo cáo chất lượng'} · {item.kyBaoCao || '-'}</Text>
                <View style={[s.badgeSmall, s[`badge_${item.mucDoTongThe?.tone || 'warning'}`]]}>
                  <Text style={[s.badgeSmallText, s[`badgeText_${item.mucDoTongThe?.tone || 'warning'}`]]}>{item.mucDoTongThe?.nhan || 'Đã lưu'}</Text>
                </View>
              </View>
              <Text style={s.historyBody}>Tiêu chí đạt: {item.tongTieuChiDat || '-'} · Người đánh giá: {item.nguoiDanhGia || '-'}</Text>
              <Text style={s.historyBody}>Người phụ trách: {item.nguoiPhuTrach || '-'} · Hạn: {item.hanHoanThanh || '-'}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ECF3F7' },
  scroll: { padding: 14, paddingBottom: 28 },
  pageTitle: { fontFamily: FONT_CHU.chinh, fontSize: 20, fontWeight: '700', color: '#0F172A' },
  pageSub: { fontFamily: FONT_CHU.chinh, fontSize: 12, lineHeight: 18, color: '#000000', marginBottom: 10 },

  heroCard: {
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.22)',
    padding: 14,
    marginBottom: 10,
    boxShadow: '0px 14px 28px rgba(15,23,42,0.08)',
  },
  heroRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' },
  heroMain: { flex: 1 },
  heroTitle: { fontFamily: FONT_CHU.chinh, fontSize: 16, fontWeight: '700', color: '#0F172A' },
  heroText: { fontFamily: FONT_CHU.chinh, fontSize: 12, lineHeight: 18, color: '#000000', marginTop: 4 },
  heroFoot: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000', marginTop: 10 },
  labelLight: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000', marginBottom: 4, marginTop: 10 },
  inputHero: { borderWidth: 1, borderColor: '#D7E2EC', borderRadius: 10, backgroundColor: 'rgba(248,250,252,0.92)', paddingHorizontal: 10, paddingVertical: 8, fontFamily: FONT_CHU.chinh, color: '#0F172A' },

  badge: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 999 },
  badge_good: { backgroundColor: '#DCFCE7' },
  badge_warning: { backgroundColor: '#FEF3C7' },
  badge_danger: { backgroundColor: '#FEE2E2' },
  badge_missing: { backgroundColor: '#E2E8F0' },
  badgeText: { fontFamily: FONT_CHU.chinh, fontSize: 11, fontWeight: '700' },
  badgeText_good: { color: '#166534' },
  badgeText_warning: { color: '#92400E' },
  badgeText_danger: { color: '#B91C1C' },
  badgeText_missing: { color: '#000000' },
  badgeSmall: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  badgeSmallText: { fontFamily: FONT_CHU.chinh, fontSize: 10, fontWeight: '700' },

  cardsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  summaryCard: { width: '48.7%', minWidth: 160, backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', padding: 12, boxShadow: '0px 10px 20px rgba(15,23,42,0.05)' },
  summaryLabel: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000' },
  summaryValue: { fontFamily: FONT_CHU.chinh, fontSize: 18, fontWeight: '700', color: '#0F172A', marginTop: 4 },
  summarySub: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000', marginTop: 4 },

  card: { backgroundColor: 'rgba(255,255,255,0.82)', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', padding: 12, marginBottom: 10, boxShadow: '0px 10px 24px rgba(15,23,42,0.05)' },
  cardTitle: { fontFamily: FONT_CHU.chinh, fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 8 },
  row2Col: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  col: { flex: 1, minWidth: 120 },
  label: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginBottom: 4, marginTop: 6 },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, backgroundColor: '#F8FAFC', paddingHorizontal: 10, paddingVertical: 8, fontFamily: FONT_CHU.chinh, color: '#0F172A' },
  multi: { minHeight: 78, textAlignVertical: 'top' },

  dataGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dataCell: { width: '48.7%', minWidth: 160, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, backgroundColor: '#F8FAFC', padding: 10 },
  dataHead: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000' },
  dataBody: { fontFamily: FONT_CHU.chinh, fontSize: 13, fontWeight: '700', color: '#0F172A', marginTop: 4 },

  criteriaRow: { flexDirection: 'row', gap: 10, borderTopWidth: 1, borderColor: '#E2E8F0', paddingTop: 10, marginTop: 10, alignItems: 'flex-start' },
  criteriaMain: { flex: 1 },
  criteriaHeadRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  criteriaCode: { fontFamily: FONT_CHU.chinh, fontSize: 10, fontWeight: '700', color: '#0C4A6E', backgroundColor: '#E0F2FE', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 999 },
  criteriaGroup: { fontFamily: FONT_CHU.chinh, fontSize: 10, color: '#000000', textTransform: 'uppercase' },
  criteriaName: { fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '700', color: '#0F172A' },
  criteriaMeta: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000', marginTop: 3 },
  criteriaBadge: { width: 132, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1 },
  criteriaBadge_good: { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' },
  criteriaBadge_warning: { backgroundColor: '#FFF7ED', borderColor: '#FDE68A' },
  criteriaBadge_danger: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  criteriaBadge_missing: { backgroundColor: '#F8FAFC', borderColor: '#CBD5E1' },
  criteriaBadgeText: { fontFamily: FONT_CHU.chinh, fontSize: 11, fontWeight: '700' },
  criteriaBadgeText_good: { color: '#166534' },
  criteriaBadgeText_warning: { color: '#C2410C' },
  criteriaBadgeText_danger: { color: '#B91C1C' },
  criteriaBadgeText_missing: { color: '#000000' },
  criteriaValue: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000', marginTop: 4 },

  recRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  recDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#DC2626', marginTop: 6, marginRight: 8 },
  recText: { flex: 1, fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000' },
  emptyHint: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000' },

  actionRowTop: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' },
  actionRowBottom: { marginTop: 12 },
  primaryBtn: { flex: 1, minWidth: 180, backgroundColor: MAU_SAC.chinh, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  primaryBtnText: { fontFamily: FONT_CHU.chinh, fontWeight: '700', color: '#FFF' },
  secondaryBtn: { flex: 1, minWidth: 180, borderWidth: 1, borderColor: '#0EA5E9', backgroundColor: '#EFF6FF', borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  secondaryBtnText: { fontFamily: FONT_CHU.chinh, fontWeight: '700', color: '#0C4A6E' },

  historyRow: { borderTopWidth: 1, borderColor: '#E2E8F0', paddingTop: 8, marginTop: 8 },
  historyTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  historyHead: { flex: 1, fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '700', color: '#000000' },
  historyBody: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginTop: 2 },
  disabled: { opacity: 0.5 },
});
