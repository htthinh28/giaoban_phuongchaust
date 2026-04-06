import React, { useMemo, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { FONT_CHU, MAU_SAC } from '../../cau-hinh/hang-so-he-thong';
import { layDanhSachHoatDongDinhDuong, luuHoatDongDinhDuong } from './dd_api';

function showMsg(title, msg) {
  if (Platform.OS === 'web') {
    globalThis.alert(`${title}\n${msg}`);
    return;
  }
  Alert.alert(title, msg);
}

const KHUNG_QUY_DINH = [
  {
    id: 'TT18',
    tieuDe: 'TT 18/2020/TT-BYT',
    trongTam: 'Tổ chức sàng lọc, đánh giá, can thiệp, tư vấn và theo dõi dinh dưỡng trong bệnh viện.',
    minhChung: 'Phiếu sàng lọc 24h, đánh giá lại, hội chẩn, tư vấn và hồ sơ dinh dưỡng.',
  },
  {
    id: 'QD4930',
    tieuDe: 'QĐ 4930/QĐ-BYT',
    trongTam: 'Chuẩn hóa mã chế độ ăn bệnh lý, thực đơn mã hóa, phối hợp điều trị - tiết chế - nhà bếp.',
    minhChung: 'Danh mục mã chế độ ăn, chỉ định NCP, thực đơn mã hóa, quy đổi suất ăn.',
  },
  {
    id: 'ATTP',
    tieuDe: 'ATTP và kiểm thực ba bước',
    trongTam: 'Kiểm soát nguyên liệu, chế biến, lưu mẫu, truy xuất và xử trí sự cố liên quan suất ăn.',
    minhChung: 'Sổ kiểm thực, nhật ký nhiệt độ, phiếu lưu mẫu, biên bản sự cố.',
  },
  {
    id: 'JCI',
    tieuDe: 'JCI / QLCL bệnh viện',
    trongTam: 'Định danh đúng người bệnh, phối hợp liên chuyên khoa, báo cáo sự cố và cải tiến liên tục.',
    minhChung: 'Biên bản giao ban, dashboard KPI, CAPA, báo cáo hài lòng và sự cố.',
  },
];

const KPI_CONFIG = [
  { key: 'tyLeSangLoc24h', nhan: 'Sàng lọc trong 24h', mucTieu: 95, donVi: '%', critical: true },
  { key: 'tyLeHoiChan24h', nhan: 'Hội chẩn ca nguy cơ cao trong 24h', mucTieu: 90, donVi: '%', critical: true },
  { key: 'tyLeDanhGiaLai', nhan: 'Đánh giá lại đúng chu kỳ', mucTieu: 90, donVi: '%', critical: true },
  { key: 'tyLeDungMaBYT', nhan: 'Chỉ định đúng mã BYT/4930', mucTieu: 95, donVi: '%', critical: true },
  { key: 'tyLeCapPhatDungGio', nhan: 'Suất ăn cấp phát đúng giờ', mucTieu: 98, donVi: '%', critical: false },
  { key: 'tyLeLuuMauATTP', nhan: 'Kiểm thực - lưu mẫu đầy đủ', mucTieu: 100, donVi: '%', critical: true },
  { key: 'tyLeDaoTao', nhan: 'Nhân viên được đào tạo cập nhật', mucTieu: 95, donVi: '%', critical: false },
  { key: 'tyLeHaiLong', nhan: 'Hài lòng người bệnh/người nhà', mucTieu: 90, donVi: '%', critical: false },
];

const CHECKLIST_GROUPS = [
  {
    id: 'QUY_CHE',
    ten: 'Quy định - quy chế - phân công',
    moTa: 'Kiểm tra hồ sơ nền và tổ chức điều hành.',
    items: [
      { id: 'QC_PHE_DUYET', nhan: 'Có quy chế/quy định hoạt động dinh dưỡng được phê duyệt và còn hiệu lực', critical: true },
      { id: 'SOP_CAP_NHAT', nhan: 'Quy trình sàng lọc, hội chẩn, cấp phát suất ăn được rà soát/cập nhật định kỳ', critical: true },
      { id: 'PHAN_CONG', nhan: 'Có phân công trách nhiệm rõ giữa lâm sàng, tiết chế, điều dưỡng, nhà bếp', critical: true },
    ],
  },
  {
    id: 'CHUYEN_MON',
    ten: 'Chuyên môn lâm sàng',
    moTa: 'Kiểm soát quy trình dinh dưỡng điều trị.',
    items: [
      { id: 'SL_BAT_BUOC', nhan: 'Sàng lọc đúng đối tượng và đúng mốc thời gian 24 giờ đầu', critical: true },
      { id: 'NCP_DAY_DU', nhan: 'Hồ sơ đánh giá/chỉ định/can thiệp dinh dưỡng ghi nhận đủ căn cứ', critical: true },
      { id: 'TAI_DANH_GIA', nhan: 'Tái đánh giá nguy cơ và đáp ứng can thiệp đúng kế hoạch', critical: true },
    ],
  },
  {
    id: 'VAN_HANH',
    ten: 'Vận hành cung ứng suất ăn',
    moTa: 'Giám sát thực đơn, cấp phát và an toàn thực phẩm.',
    items: [
      { id: 'MENU_MA_HOA', nhan: 'Thực đơn mã hóa, quy đổi định lượng và mã chế độ ăn thống nhất', critical: true },
      { id: 'KT_BA_BUOC', nhan: 'Kiểm thực ba bước, lưu mẫu và nhật ký nhiệt độ đầy đủ', critical: true },
      { id: 'TRUY_XUAT', nhan: 'Có khả năng truy xuất suất ăn, ca trực và lô nguyên liệu khi phát sinh sự cố', critical: true },
    ],
  },
  {
    id: 'CAI_TIEN',
    ten: 'Đào tạo - giám sát - cải tiến',
    moTa: 'Theo dõi năng lực nhân sự và cải tiến chất lượng.',
    items: [
      { id: 'DAO_TAO', nhan: 'Đào tạo, tái đào tạo nhân viên theo kế hoạch năm/quý', critical: false },
      { id: 'BAO_CAO_SU_CO', nhan: 'Sự cố và phản ánh được tiếp nhận, phân tích nguyên nhân và phản hồi', critical: true },
      { id: 'CAPA', nhan: 'Có CAPA, người phụ trách và hạn hoàn thành cho các điểm chưa đạt', critical: true },
    ],
  },
];

const CHECKLIST_ITEMS = CHECKLIST_GROUPS.flatMap((group) => group.items);

function parseNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const normalized = String(value).replace(',', '.').trim();
  const numeric = Number.parseFloat(normalized);
  return Number.isFinite(numeric) ? numeric : null;
}

function taoTrangThaiKpi(value, mucTieu) {
  if (value === null) return 'missing';
  if (value >= mucTieu) return 'good';
  if (value >= mucTieu - 5) return 'warning';
  return 'danger';
}

export default function DdTabQuanLyHoatDong() {
  const [form, setForm] = useState({
    ngayBaoCao: '',
    kyBaoCao: '',
    loaiBaoCao: 'Tháng',
    khoaPhong: '',
    nguoiPhuTrach: '',
    soQuyetDinhNoiBo: '',
    phamViGiamSat: '',
    tongNguoiBenhNoiTru: '',
    soNguoiBenhNguyCo: '',
    soSuatAnCungUng: '',
    tyLeSangLoc24h: '',
    tyLeHoiChan24h: '',
    tyLeDanhGiaLai: '',
    tyLeDungMaBYT: '',
    tyLeCapPhatDungGio: '',
    tyLeLuuMauATTP: '',
    tyLeDaoTao: '',
    tyLeHaiLong: '',
    checklist: CHECKLIST_ITEMS.reduce((acc, x) => ({ ...acc, [x.id]: false }), {}),
    viPham: '',
    nguyenNhanGoc: '',
    hanhDongKhacPhuc: '',
    nguoiPhuTrachKhacPhuc: '',
    hanHoanThanh: '',
    minhChungKemTheo: '',
    kienNghiDieuPhoi: '',
    ghiChu: '',
  });
  const [dangLuu, setDangLuu] = useState(false);
  const [dangTai, setDangTai] = useState(false);
  const [lichSu, setLichSu] = useState([]);

  const capNhat = (key, val) => setForm((p) => ({ ...p, [key]: val }));
  const capNhatChecklist = (id) => setForm((p) => ({ ...p, checklist: { ...p.checklist, [id]: !p.checklist[id] } }));

  const tongQuanKpi = useMemo(() => KPI_CONFIG.map((cfg) => {
    const value = parseNumber(form[cfg.key]);
    const status = taoTrangThaiKpi(value, cfg.mucTieu);
    return { ...cfg, value, status };
  }), [form]);

  const tongKpiDat = useMemo(() => tongQuanKpi.filter((item) => item.status === 'good').length, [tongQuanKpi]);

  const diemTuanThu = useMemo(() => {
    const daDat = Object.values(form.checklist).filter(Boolean).length;
    return `${daDat}/${CHECKLIST_ITEMS.length}`;
  }, [form.checklist]);

  const mucDoRuiRo = useMemo(() => {
    const thieuChecklistTrongYeu = CHECKLIST_ITEMS.some((item) => item.critical && !form.checklist[item.id]);
    const kpiNguyCoCao = tongQuanKpi.some((item) => item.critical && item.status === 'danger');
    const coCanhBao = tongQuanKpi.some((item) => item.status === 'warning' || item.status === 'missing');

    if (thieuChecklistTrongYeu || kpiNguyCoCao) {
      return { nhan: 'Nguy cơ cao', tone: 'danger', moTa: 'Cần CAPA ưu tiên và báo cáo lãnh đạo/khoa liên quan.' };
    }
    if (coCanhBao || Object.values(form.checklist).some((value) => !value)) {
      return { nhan: 'Nguy cơ trung bình', tone: 'warning', moTa: 'Có điểm lệch chuẩn, cần theo dõi và hoàn tất khắc phục.' };
    }
    return { nhan: 'Đạt kiểm soát', tone: 'good', moTa: 'Bộ tiêu chí đang vận hành ổn định, tiếp tục duy trì giám sát.' };
  }, [form.checklist, tongQuanKpi]);

  const uuTienKhacPhuc = useMemo(() => {
    const missingCritical = CHECKLIST_ITEMS.filter((item) => item.critical && !form.checklist[item.id]).map((item) => item.nhan);
    const kpiLech = tongQuanKpi.filter((item) => item.status !== 'good').map((item) => item.nhan);
    return [...missingCritical, ...kpiLech].slice(0, 5);
  }, [form.checklist, tongQuanKpi]);

  const luuBaoCao = async () => {
    if (!form.ngayBaoCao || !form.khoaPhong || !form.nguoiPhuTrach) {
      showMsg('Thiếu thông tin', 'Vui lòng nhập ngày báo cáo, khoa/phòng và người phụ trách.');
      return;
    }
    setDangLuu(true);
    try {
      await luuHoatDongDinhDuong({
        ...form,
        tongQuanKpi,
        tongKpiDat: `${tongKpiDat}/${KPI_CONFIG.length}`,
        diemTuanThu,
        mucDoRuiRo: mucDoRuiRo.nhan,
        uuTienKhacPhuc,
        thoiGian: new Date().toISOString(),
      });
      showMsg('Thành công', 'Đã lưu báo cáo hoạt động dinh dưỡng.');
    } catch {
      showMsg('Lỗi', 'Không thể lưu báo cáo hoạt động.');
    } finally {
      setDangLuu(false);
    }
  };

  const taiLichSu = async () => {
    setDangTai(true);
    try {
      const ds = await layDanhSachHoatDongDinhDuong();
      const sorted = (ds || []).sort((a, b) => new Date(b.thoiGian || 0) - new Date(a.thoiGian || 0));
      setLichSu(sorted.slice(0, 10));
    } catch {
      showMsg('Lỗi', 'Không thể tải lịch sử hoạt động.');
    } finally {
      setDangTai(false);
    }
  };

  return (
    <ScrollView style={s.container} contentContainerStyle={s.scroll}>
      <Text style={s.pageTitle}>Quản lý hoạt động dinh dưỡng bệnh viện</Text>
      <Text style={s.pageSub}>Rà soát quy định, quy chế, KPI vận hành và CAPA theo TT 18/2020/TT-BYT, QĐ 4930/QĐ-BYT, ATTP và quản lý chất lượng bệnh viện.</Text>

      <View style={s.heroCard}>
        <View style={s.heroRow}>
          <View style={s.heroMain}>
            <Text style={s.heroTitle}>Bảng điều hành tuân thủ dinh dưỡng</Text>
            <Text style={s.heroText}>Theo dõi cùng lúc nền pháp lý, chuyên môn lâm sàng, vận hành suất ăn và hành động khắc phục để không bỏ sót điểm rủi ro.</Text>
          </View>
          <View style={[s.riskBadge, s[`riskBadge_${mucDoRuiRo.tone}`]]}>
            <Text style={[s.riskBadgeText, s[`riskBadgeText_${mucDoRuiRo.tone}`]]}>{mucDoRuiRo.nhan}</Text>
          </View>
        </View>
        <Text style={s.heroNote}>{mucDoRuiRo.moTa}</Text>
        <View style={s.heroStats}>
          <View style={s.heroStatCard}>
            <Text style={s.heroStatLabel}>KPI đạt</Text>
            <Text style={s.heroStatValue}>{tongKpiDat}/{KPI_CONFIG.length}</Text>
          </View>
          <View style={s.heroStatCard}>
            <Text style={s.heroStatLabel}>Checklist đạt</Text>
            <Text style={s.heroStatValue}>{diemTuanThu}</Text>
          </View>
          <View style={s.heroStatCard}>
            <Text style={s.heroStatLabel}>Ưu tiên xử lý</Text>
            <Text style={s.heroStatValue}>{uuTienKhacPhuc.length}</Text>
          </View>
        </View>
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Khung quy định và minh chứng bắt buộc</Text>
        {KHUNG_QUY_DINH.map((item) => (
          <View key={item.id} style={s.regCard}>
            <Text style={s.regTitle}>{item.tieuDe}</Text>
            <Text style={s.regText}>{item.trongTam}</Text>
            <Text style={s.regHint}>Minh chứng: {item.minhChung}</Text>
          </View>
        ))}
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Thông tin báo cáo</Text>
        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.label}>Ngày báo cáo</Text>
            <TextInput style={s.input} value={form.ngayBaoCao} onChangeText={(v) => capNhat('ngayBaoCao', v)} placeholder="30/03/2026" />
          </View>
          <View style={s.col}>
            <Text style={s.label}>Kỳ báo cáo</Text>
            <TextInput style={s.input} value={form.kyBaoCao} onChangeText={(v) => capNhat('kyBaoCao', v)} placeholder="Tháng 03/2026" />
          </View>
        </View>
        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.label}>Loại báo cáo</Text>
            <TextInput style={s.input} value={form.loaiBaoCao} onChangeText={(v) => capNhat('loaiBaoCao', v)} placeholder="Tháng / Quý / Đột xuất" />
          </View>
          <View style={s.col}>
            <Text style={s.label}>Khoa/phòng</Text>
            <TextInput style={s.input} value={form.khoaPhong} onChangeText={(v) => capNhat('khoaPhong', v)} placeholder="Nội tổng hợp" />
          </View>
        </View>
        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.label}>Người phụ trách</Text>
            <TextInput style={s.input} value={form.nguoiPhuTrach} onChangeText={(v) => capNhat('nguoiPhuTrach', v)} placeholder="CNDD / Điều dưỡng trưởng" />
          </View>
          <View style={s.col}>
            <Text style={s.label}>Số quyết định / quy chế nội bộ</Text>
            <TextInput style={s.input} value={form.soQuyetDinhNoiBo} onChangeText={(v) => capNhat('soQuyetDinhNoiBo', v)} placeholder="QĐ-.../2026" />
          </View>
        </View>
        <Text style={s.label}>Phạm vi giám sát</Text>
        <TextInput style={s.input} value={form.phamViGiamSat} onChangeText={(v) => capNhat('phamViGiamSat', v)} placeholder="Toàn viện / khoa trọng điểm / bếp ăn" />
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Quy mô vận hành kỳ báo cáo</Text>
        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.label}>Tổng NB nội trú</Text>
            <TextInput style={s.input} value={form.tongNguoiBenhNoiTru} onChangeText={(v) => capNhat('tongNguoiBenhNoiTru', v)} keyboardType="numeric" />
          </View>
          <View style={s.col}>
            <Text style={s.label}>NB nguy cơ dinh dưỡng</Text>
            <TextInput style={s.input} value={form.soNguoiBenhNguyCo} onChangeText={(v) => capNhat('soNguoiBenhNguyCo', v)} keyboardType="numeric" />
          </View>
        </View>
        <Text style={s.label}>Tổng suất ăn cung ứng</Text>
        <TextInput style={s.input} value={form.soSuatAnCungUng} onChangeText={(v) => capNhat('soSuatAnCungUng', v)} keyboardType="numeric" />
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>KPI tuân thủ dinh dưỡng</Text>
        <View style={s.kpiGrid}>
          {KPI_CONFIG.map((item) => {
            const status = tongQuanKpi.find((x) => x.key === item.key)?.status || 'missing';
            return (
              <View key={item.key} style={[s.kpiCard, s[`kpiCard_${status}`]]}>
                <Text style={s.kpiLabel}>{item.nhan}</Text>
                <TextInput
                  style={s.kpiInput}
                  value={form[item.key]}
                  onChangeText={(v) => capNhat(item.key, v)}
                  keyboardType="decimal-pad"
                  placeholder={`${item.mucTieu}`}
                />
                <View style={s.kpiMetaRow}>
                  <Text style={s.kpiMeta}>Mục tiêu: ≥ {item.mucTieu}{item.donVi}</Text>
                  <Text style={[s.kpiStatus, s[`kpiStatus_${status}`]]}>
                    {status === 'good' ? 'Đạt' : status === 'warning' ? 'Cần theo dõi' : status === 'danger' ? 'Không đạt' : 'Chưa nhập'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Checklist tuân thủ quy định</Text>
        {CHECKLIST_GROUPS.map((group) => (
          <View key={group.id} style={s.groupBlock}>
            <Text style={s.groupTitle}>{group.ten}</Text>
            <Text style={s.groupSub}>{group.moTa}</Text>
            {group.items.map((item) => (
              <TouchableOpacity key={item.id} style={[s.checkItem, form.checklist[item.id] && s.checkItemActive]} onPress={() => capNhatChecklist(item.id)}>
                <View style={[s.checkDot, form.checklist[item.id] && s.checkDotActive]} />
                <View style={s.checkContent}>
                  <Text style={[s.checkText, form.checklist[item.id] && s.checkTextActive]}>{item.nhan}</Text>
                  <Text style={[s.checkLevel, item.critical ? s.checkLevelCritical : s.checkLevelStandard]}>{item.critical ? 'Trọng yếu' : 'Theo dõi'}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ))}
        <Text style={s.scoreText}>Điểm tuân thủ: {diemTuanThu}</Text>
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Sai sót, nguyên nhân gốc và CAPA</Text>
        <Text style={s.label}>Nội dung chưa đạt/vi phạm</Text>
        <TextInput style={[s.input, s.multi]} multiline value={form.viPham} onChangeText={(v) => capNhat('viPham', v)} placeholder="Mô tả điểm chưa phù hợp..." />
        <Text style={s.label}>Nguyên nhân gốc</Text>
        <TextInput style={[s.input, s.multi]} multiline value={form.nguyenNhanGoc} onChangeText={(v) => capNhat('nguyenNhanGoc', v)} placeholder="Thiếu quy trình, thiếu giám sát, thiếu nhân lực, lệch quy trình..." />
        <Text style={s.label}>Hành động khắc phục</Text>
        <TextInput style={[s.input, s.multi]} multiline value={form.hanhDongKhacPhuc} onChangeText={(v) => capNhat('hanhDongKhacPhuc', v)} placeholder="Kế hoạch cải tiến trong tháng..." />
        <View style={s.row2Col}>
          <View style={s.col}>
            <Text style={s.label}>Người phụ trách CAPA</Text>
            <TextInput style={s.input} value={form.nguoiPhuTrachKhacPhuc} onChangeText={(v) => capNhat('nguoiPhuTrachKhacPhuc', v)} placeholder="Trưởng khoa / CNDD / bếp trưởng" />
          </View>
          <View style={s.col}>
            <Text style={s.label}>Hạn hoàn thành</Text>
            <TextInput style={s.input} value={form.hanHoanThanh} onChangeText={(v) => capNhat('hanHoanThanh', v)} placeholder="05/04/2026" />
          </View>
        </View>
        <Text style={s.label}>Minh chứng kèm theo</Text>
        <TextInput style={s.input} value={form.minhChungKemTheo} onChangeText={(v) => capNhat('minhChungKemTheo', v)} placeholder="Biên bản, ảnh lưu mẫu, phiếu kiểm tra, link dashboard..." />
        <Text style={s.label}>Kiến nghị điều phối/liên khoa</Text>
        <TextInput style={[s.input, s.multi]} multiline value={form.kienNghiDieuPhoi} onChangeText={(v) => capNhat('kienNghiDieuPhoi', v)} placeholder="Nhu cầu hỗ trợ từ điều dưỡng, CNTT, cung ứng, KSNK..." />
        <Text style={s.label}>Ghi chú thêm</Text>
        <TextInput style={[s.input, s.multi]} multiline value={form.ghiChu} onChangeText={(v) => capNhat('ghiChu', v)} placeholder="Thông tin vận hành liên quan..." />
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Ưu tiên cải tiến trong kỳ</Text>
        {uuTienKhacPhuc.length > 0 ? uuTienKhacPhuc.map((item, idx) => (
          <View key={`${item}-${idx}`} style={s.priorityRow}>
            <View style={s.priorityDot} />
            <Text style={s.priorityText}>{item}</Text>
          </View>
        )) : <Text style={s.emptyHint}>Chưa có mục ưu tiên, bộ tiêu chí đang đạt chuẩn.</Text>}
      </View>

      <View style={s.actionRow}>
        <TouchableOpacity style={[s.primaryBtn, dangLuu && s.disabled]} onPress={luuBaoCao} disabled={dangLuu}>
          <Text style={s.primaryBtnText}>{dangLuu ? 'Đang lưu...' : 'Lưu báo cáo hoạt động'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.secondaryBtn, dangTai && s.disabled]} onPress={taiLichSu} disabled={dangTai}>
          <Text style={s.secondaryBtnText}>{dangTai ? 'Đang tải...' : 'Tải lịch sử gần nhất'}</Text>
        </TouchableOpacity>
      </View>

      {lichSu.length > 0 && (
        <View style={s.card}>
          <Text style={s.cardTitle}>Lịch sử báo cáo gần đây</Text>
          {lichSu.map((x, idx) => (
            <View key={x.id || `${x.ngayBaoCao}-${idx}`} style={s.historyRow}>
              <View style={s.historyTopRow}>
                <Text style={s.historyHead}>{x.ngayBaoCao || '-'} · {x.khoaPhong || '-'}</Text>
                <View style={[s.historyRiskBadge, s[`historyRiskBadge_${x.mucDoRuiRo === 'Nguy cơ cao' ? 'danger' : x.mucDoRuiRo === 'Nguy cơ trung bình' ? 'warning' : 'good'}`]]}>
                  <Text style={s.historyRiskText}>{x.mucDoRuiRo || 'Chưa phân loại'}</Text>
                </View>
              </View>
              <Text style={s.historyBody}>Checklist: {x.diemTuanThu || '-'} · KPI đạt: {x.tongKpiDat || '-'} · Sàng lọc 24h: {x.tyLeSangLoc24h || '-'}%</Text>
              {!!x.nguoiPhuTrachKhacPhuc && <Text style={s.historyBody}>CAPA: {x.nguoiPhuTrachKhacPhuc} · Hạn: {x.hanHoanThanh || '-'}</Text>}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  scroll: { padding: 14, paddingBottom: 28 },
  pageTitle: { fontFamily: FONT_CHU.chinh, fontSize: 20, fontWeight: '700', color: '#0F172A' },
  pageSub: { fontFamily: FONT_CHU.chinh, fontSize: 12, lineHeight: 18, color: '#000000', marginBottom: 10 },

  heroCard: {
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.24)',
    padding: 14,
    marginBottom: 10,
    boxShadow: '0px 14px 32px rgba(15, 23, 42, 0.08)',
  },
  heroRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', justifyContent: 'space-between' },
  heroMain: { flex: 1 },
  heroTitle: { fontFamily: FONT_CHU.chinh, fontSize: 16, fontWeight: '700', color: '#0F172A' },
  heroText: { fontFamily: FONT_CHU.chinh, fontSize: 12, lineHeight: 18, color: '#000000', marginTop: 4 },
  heroNote: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginTop: 10 },
  heroStats: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' },
  heroStatCard: { minWidth: 96, backgroundColor: 'rgba(248,250,252,0.88)', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 10, paddingVertical: 8 },
  heroStatLabel: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000' },
  heroStatValue: { fontFamily: FONT_CHU.chinh, fontSize: 15, fontWeight: '700', color: '#0F172A', marginTop: 2 },
  riskBadge: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 999 },
  riskBadge_good: { backgroundColor: '#DCFCE7' },
  riskBadge_warning: { backgroundColor: '#FEF3C7' },
  riskBadge_danger: { backgroundColor: '#FEE2E2' },
  riskBadgeText: { fontFamily: FONT_CHU.chinh, fontSize: 11, fontWeight: '700' },
  riskBadgeText_good: { color: '#166534' },
  riskBadgeText_warning: { color: '#92400E' },
  riskBadgeText_danger: { color: '#B91C1C' },

  card: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.92)',
    padding: 12,
    marginBottom: 10,
    boxShadow: '0px 10px 24px rgba(15, 23, 42, 0.05)',
  },
  cardTitle: { fontFamily: FONT_CHU.chinh, fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 8 },
  label: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginBottom: 4, marginTop: 6 },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, backgroundColor: '#F8FAFC', paddingHorizontal: 10, paddingVertical: 8, fontFamily: FONT_CHU.chinh, color: '#0F172A' },
  multi: { minHeight: 70, textAlignVertical: 'top' },

  row2Col: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  col: { flex: 1 },

  regCard: { borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, backgroundColor: '#F8FAFC', padding: 10, marginBottom: 8 },
  regTitle: { fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '700', color: '#0F172A' },
  regText: { fontFamily: FONT_CHU.chinh, fontSize: 12, lineHeight: 18, color: '#000000', marginTop: 4 },
  regHint: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#0C4A6E', marginTop: 6 },

  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kpiCard: { width: '48.5%', minWidth: 220, borderRadius: 12, borderWidth: 1, padding: 10, backgroundColor: '#FFFFFF' },
  kpiCard_good: { borderColor: '#BBF7D0', backgroundColor: '#F0FDF4' },
  kpiCard_warning: { borderColor: '#FDE68A', backgroundColor: '#FFF7ED' },
  kpiCard_danger: { borderColor: '#FECACA', backgroundColor: '#FEF2F2' },
  kpiCard_missing: { borderColor: '#CBD5E1', backgroundColor: '#F8FAFC' },
  kpiLabel: { fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '700', color: '#1E293B', minHeight: 34 },
  kpiInput: { marginTop: 8, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, backgroundColor: '#FFF', paddingHorizontal: 10, paddingVertical: 8, fontFamily: FONT_CHU.chinh, color: '#0F172A' },
  kpiMetaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 8 },
  kpiMeta: { flex: 1, fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000' },
  kpiStatus: { fontFamily: FONT_CHU.chinh, fontSize: 11, fontWeight: '700' },
  kpiStatus_good: { color: '#166534' },
  kpiStatus_warning: { color: '#C2410C' },
  kpiStatus_danger: { color: '#B91C1C' },
  kpiStatus_missing: { color: '#000000' },

  groupBlock: { marginBottom: 10 },
  groupTitle: { fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '700', color: '#0F172A' },
  groupSub: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000', marginTop: 2, marginBottom: 6 },

  checkItem: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, padding: 10, backgroundColor: '#F8FAFC', marginBottom: 8 },
  checkItemActive: { borderColor: MAU_SAC.chinh, backgroundColor: MAU_SAC.phu },
  checkDot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: '#CBD5E1', marginRight: 10 },
  checkDotActive: { borderColor: MAU_SAC.chinh, backgroundColor: MAU_SAC.chinh },
  checkContent: { flex: 1 },
  checkText: { flex: 1, fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000' },
  checkTextActive: { color: MAU_SAC.chinh, fontWeight: '700' },
  checkLevel: { fontFamily: FONT_CHU.chinh, fontSize: 10, fontWeight: '700', marginTop: 4, textTransform: 'uppercase' },
  checkLevelCritical: { color: '#B91C1C' },
  checkLevelStandard: { color: '#0369A1' },
  scoreText: { fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '700', color: '#0C4A6E', marginTop: 6 },

  priorityRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  priorityDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#DC2626', marginTop: 6, marginRight: 8 },
  priorityText: { flex: 1, fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000' },
  emptyHint: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000' },

  actionRow: { gap: 8, marginBottom: 10 },
  primaryBtn: { backgroundColor: MAU_SAC.chinh, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  primaryBtnText: { fontFamily: FONT_CHU.chinh, color: '#FFF', fontWeight: '700' },
  secondaryBtn: { borderWidth: 1, borderColor: '#0EA5E9', backgroundColor: '#EFF6FF', borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  secondaryBtnText: { fontFamily: FONT_CHU.chinh, color: '#0C4A6E', fontWeight: '700' },

  historyRow: { borderTopWidth: 1, borderColor: '#E2E8F0', paddingTop: 8, marginTop: 8 },
  historyTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  historyHead: { fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '700', color: '#000000' },
  historyBody: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginTop: 2 },
  historyRiskBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  historyRiskBadge_good: { backgroundColor: '#DCFCE7' },
  historyRiskBadge_warning: { backgroundColor: '#FEF3C7' },
  historyRiskBadge_danger: { backgroundColor: '#FEE2E2' },
  historyRiskText: { fontFamily: FONT_CHU.chinh, fontSize: 10, fontWeight: '700', color: '#1E293B' },

  disabled: { opacity: 0.5 },
});

