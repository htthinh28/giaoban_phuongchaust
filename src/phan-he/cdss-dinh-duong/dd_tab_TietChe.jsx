import React, { useEffect, useMemo, useState } from 'react';

import { Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { FONT_CHU, MAU_SAC } from '../../cau-hinh/hang-so-he-thong';
import { goiAiPhanTichLamSang } from '../../api/dich-vu-gemini-ai';
import {
  BANG_QUY_DOI_THUC_PHAM,
  BUA_AN,
  CHE_DO_AN_BENH_LY,
  MENU_MAU_THEO_CHE_DO,
  NGAY_TRONG_TUAN,
  NHIET_DO_AN_TOAN,
} from './dd_hang_so';
import { luuBienBanAnToan, luuKeHoachThucDon, luuXuatAn } from './dd_api';
import { usePersistentWebRouteState } from '../../tien-ich/dieu-huong-web';

function showMsg(title, msg) {
  if (Platform.OS === 'web') {
    globalThis.alert(`${title}\n${msg}`);
    return;
  }
  Alert.alert(title, msg);
}

export default function DdTabTietChe({ benhNhan } = {}) {
  const [tabActive, setTabActive] = usePersistentWebRouteState('ddTietCheTab', 'THUC_DON', ['THUC_DON', 'XUAT_AN', 'AN_TOAN']);
  const danhSachMenu = Object.entries(MENU_MAU_THEO_CHE_DO);

  const taoThucDonRong = () => {
    const td = {};
    NGAY_TRONG_TUAN.forEach((ngay) => {
      td[ngay] = {};
      BUA_AN.forEach((bua) => {
        td[ngay][bua] = '';
      });
    });
    return td;
  };

  const [thucDon, setThucDon] = useState(taoThucDonRong());
  const [tuanThucDon, setTuanThucDon] = useState('');
  const [dangLuuThucDon, setDangLuuThucDon] = useState(false);
  const [maMauChon, setMaMauChon] = useState('DB');

  const [ngayXuat, setNgayXuat] = useState('');
  const [soLuongXuat, setSoLuongXuat] = useState(() => {
    const obj = {};
    CHE_DO_AN_BENH_LY.forEach((c) => {
      obj[c.ma_byt] = 0;
    });
    return obj;
  });
  const [phanBoKhoa, setPhanBoKhoa] = useState([{ id: 'KHOA_1', khoaPhong: '', soSuat: 0 }]);
  const [phanBoNguoiBenh, setPhanBoNguoiBenh] = useState([{ id: 'BN_1', tenBN: '', maBN: '', khoaPhong: '', soSuat: 0 }]);
  const [dangLuuXuat, setDangLuuXuat] = useState(false);

  const [atBienBan, setAtBienBan] = useState({
    ngay: '',
    bua: 'Trưa',
    khu_vuc: '',
    nhiet_do_giao: '',
    nhiet_do_nhan: '',
    nguoi_giao: '',
    nguoi_nhan: '',
    ket_qua: 'DAT',
    ghi_chu: '',
  });
  const [dangLuuAT, setDangLuuAT] = useState(false);

  // ── AI — Thực đơn cá thể hóa ─────────────────────────────────
  const [hienAIPanel, setHienAIPanel] = useState(false);
  const [bnAI, setBnAI] = useState({ tenBN: '', tuoi: '', canNang: '', chieuCao: '', cheDoAn: 'DB', diUng: '', ghiChu: '' });

    // Tự động pre-fill thông tin BN cho AI panel khi benhNhan thay đổi
    useEffect(() => {
      if (!benhNhan?.maBN && !benhNhan?.tenBN) return;
      setBnAI((p) => ({
        ...p,
        tenBN: benhNhan.tenBN || p.tenBN,
        tuoi: benhNhan.tuoi || p.tuoi,
        canNang: benhNhan.canNang || p.canNang,
        chieuCao: benhNhan.chieuCao || p.chieuCao,
        diUng: benhNhan.tienSuDiUng || p.diUng,
      }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [benhNhan?.maBN, benhNhan?.tenBN]);
  const [aiKetQua, setAiKetQua] = useState('');
  const [dangGoiAI, setDangGoiAI] = useState(false);

  const menuMau = MENU_MAU_THEO_CHE_DO[maMauChon];
  const tongXuat = Object.values(soLuongXuat).reduce((a, b) => a + b, 0);
  const tongPhanBoKhoa = phanBoKhoa.reduce((sum, item) => sum + (Number(item.soSuat) || 0), 0);
  const tongPhanBoNguoiBenh = phanBoNguoiBenh.reduce((sum, item) => sum + (Number(item.soSuat) || 0), 0);

  const canhBaoNhiet = useMemo(() => {
    const giao = parseFloat(atBienBan.nhiet_do_giao);
    const nhan = parseFloat(atBienBan.nhiet_do_nhan);
    return (!isNaN(giao) && giao < NHIET_DO_AN_TOAN.thuc_an_nong_min) || (!isNaN(nhan) && nhan < NHIET_DO_AN_TOAN.thuc_an_nong_min);
  }, [atBienBan.nhiet_do_giao, atBienBan.nhiet_do_nhan]);

  useEffect(() => {
    const maGoiY = benhNhan?.maCheDoAn || benhNhan?.maCheDoNoiBo;
    if (!maGoiY) return;
    if (MENU_MAU_THEO_CHE_DO[maGoiY]) {
      setMaMauChon(maGoiY);
      return;
    }
    const matched = Object.entries(MENU_MAU_THEO_CHE_DO).find(([key, menu]) => key === maGoiY || menu.ma_thuc_don === maGoiY);
    if (matched) setMaMauChon(matched[0]);
  }, [benhNhan?.maCheDoAn, benhNhan?.maCheDoNoiBo]);

  const capNhatThucDon = (ngay, bua, val) => {
    setThucDon((p) => ({ ...p, [ngay]: { ...p[ngay], [bua]: val } }));
  };

  const goiAIThucDon = async () => {
    const { tenBN, tuoi, canNang, chieuCao, cheDoAn, diUng, ghiChu } = bnAI;
    if (!tuoi || !canNang) {
      showMsg('Thiếu thông tin', 'Vui lòng nhập ít nhất tuổi và cân nặng để AI tính toán.');
      return;
    }
    setDangGoiAI(true);
    setAiKetQua('');
    const cheDoInfo = CHE_DO_AN_BENH_LY.find(c => c.ma === cheDoAn || c.ma_byt === cheDoAn);
    const prompt = `Bạn là chuyên gia dinh dưỡng lâm sàng tại bệnh viện Việt Nam.
Hãy lập thực đơn dinh dưỡng cá thể hóa cho 1 ngày (3 bữa chính + 1 bữa phụ), tính toán thành phần dinh dưỡng chi tiết.

THÔNG TIN BỆNH NHÂN:
- Tên: ${tenBN || '(không có)'}
- Tuổi: ${tuoi} tuổi
- Cân nặng: ${canNang} kg${chieuCao ? `  |  Chiều cao: ${chieuCao} cm` : ''}
- Chế độ ăn bệnh lý: ${cheDoInfo ? cheDoInfo.ten + ' (' + cheDoInfo.ma_byt + ')' : cheDoAn}
${cheDoInfo ? `- Nguyên tắc bếp: ${cheDoInfo.nguyen_tac_bep || ''}` : ''}
${cheDoInfo ? `- Năng lượng mục tiêu: ${cheDoInfo.nang_luong_kcal_per_kg ? cheDoInfo.nang_luong_kcal_per_kg[0] + '–' + cheDoInfo.nang_luong_kcal_per_kg[1] + ' kcal/kg/ngày' : ''}` : ''}
${diUng ? `- Dị ứng/kiêng: ${diUng}` : ''}
${ghiChu ? `- Ghi chú bác sĩ: ${ghiChu}` : ''}

YÊU CẦU:
1. Tính tổng năng lượng cần thiết (kcal/ngày) theo cân nặng và chế độ ăn.
2. Phân bổ macronutrient: Protein (g), Glucid (g), Lipid (g).
3. Đề xuất thực đơn 1 ngày gồm: Bữa sáng / Bữa trưa / Bữa chiều / Bữa phụ.
4. Với mỗi bữa: liệt kê món ăn, khối lượng (g), kcal ước tính.
5. Tổng kết bảng dinh dưỡng cả ngày: Tổng kcal, Protein, Glucid, Lipid, Chất xơ, Nước.
6. Lưu ý đặc biệt phù hợp chế độ ăn bệnh lý.
Trả lời bằng tiếng Việt, ngắn gọn, rõ ràng, dùng định dạng có cấu trúc (dùng --- để phân cách bữa ăn).`;

    try {
      const res = await goiAiPhanTichLamSang(prompt, { maxTokens: 1800, temperature: 0.3 });
      setAiKetQua(res);
    } catch {
      showMsg('Lỗi AI', 'Không thể kết nối hệ thống AI. Vui lòng thử lại.');
    } finally {
      setDangGoiAI(false);
    }
  };

  const apDungMenuAI = () => {
    if (!aiKetQua) return;
    // Parse AI text để điền vào lưới thực đơn — tìm bữa sáng/trưa/chiều/phụ
    const lines = aiKetQua.split('\n');
    const buaMap = { Sáng: [], Trưa: [], Chiều: [], Phụ: [] };
    let currentBua = null;
    const buaKeys = {
      'sáng': 'Sáng',
      'trưa': 'Trưa',
      'chiều': 'Chiều',
      'phụ': 'Phụ',
      'bua sang': 'Sáng',
      'bua trua': 'Trưa',
      'bua chieu': 'Chiều',
      'bua phu': 'Phụ',
    };
    lines.forEach(line => {
      const l = line.toLowerCase();
      for (const [key, val] of Object.entries(buaKeys)) {
        if (l.includes('bữa ' + key) || l.includes(key + ':')) { currentBua = val; return; }
      }
      if (currentBua && line.trim() && !line.startsWith('---') && !line.startsWith('#')) {
        buaMap[currentBua].push(line.trim());
      }
    });
    const next = { ...thucDon };
    NGAY_TRONG_TUAN.forEach(ngay => {
      BUA_AN.forEach(bua => {
        const content = buaMap[bua]?.slice(0, 3).join('; ');
        if (content) next[ngay][bua] = content;
      });
    });
    setThucDon(next);
    showMsg('Đã áp dụng', 'Thực đơn AI đã được điền vào lưới 7 ngày. Bạn có thể chỉnh sửa từng ô.');
  };

  const apDungMenuMau = () => {
    if (!menuMau) return;
    const next = { ...thucDon };
    NGAY_TRONG_TUAN.forEach((ngay) => {
      BUA_AN.forEach((bua) => {
        next[ngay][bua] = menuMau.ngay_mau[bua] || '';
      });
    });
    setThucDon(next);
    showMsg('Đã áp dụng', `Đã áp dụng ${menuMau.ten} cho tất cả ngày trong tuần.`);
  };

  const luuThucDonTuan = async () => {
    if (!tuanThucDon) {
      showMsg('Thiếu thông tin', 'Vui lòng nhập tuần áp dụng.');
      return;
    }
    setDangLuuThucDon(true);
    try {
      await luuKeHoachThucDon({
        tuan: tuanThucDon,
        maMauChon,
        thucDon,
        bangQuyDoi: BANG_QUY_DOI_THUC_PHAM,
        thoiGian: new Date().toISOString(),
      });
      showMsg('Thành công', 'Đã lưu kế hoạch thực đơn tuần.');
    } catch {
      showMsg('Lỗi', 'Không thể lưu kế hoạch thực đơn.');
    } finally {
      setDangLuuThucDon(false);
    }
  };

  const luuXuatAnNgày = async () => {
    if (!ngayXuat) {
      showMsg('Thiếu ngày', 'Vui lòng nhập ngày xuất ăn.');
      return;
    }
    if (tongXuat === 0) {
      showMsg('Thiếu số liệu', 'Vui lòng nhập số lượng suất ăn.');
      return;
    }
    if (tongPhanBoKhoa + tongPhanBoNguoiBenh > tongXuat) {
      showMsg('Lệch số liệu', 'Tổng suất đã phân bổ theo khoa và người bệnh đang lớn hơn tổng suất xuất. Vui lòng kiểm tra lại.');
      return;
    }
    setDangLuuXuat(true);
    try {
      await luuXuatAn({
        ngay: ngayXuat,
        soLuong: soLuongXuat,
        tongSuat: tongXuat,
        phanBoKhoa: phanBoKhoa.filter((item) => item.khoaPhong || Number(item.soSuat) > 0),
        phanBoNguoiBenh: phanBoNguoiBenh.filter((item) => item.tenBN || item.maBN || Number(item.soSuat) > 0),
        thoiGian: new Date().toISOString(),
      });
      showMsg('Thành công', `Đã lưu phiếu xuất ăn ngày ${ngayXuat}.`);
    } catch {
      showMsg('Lỗi', 'Không thể lưu phiếu xuất ăn.');
    } finally {
      setDangLuuXuat(false);
    }
  };

  const luuBienBan = async () => {
    if (!atBienBan.ngay) {
      showMsg('Thiếu ngày', 'Vui lòng nhập ngày biên bản.');
      return;
    }
    setDangLuuAT(true);
    try {
      await luuBienBanAnToan({
        bienBan: atBienBan,
        canh_bao_nhiet_do: canhBaoNhiet,
        thoiGian: new Date().toISOString(),
      });
      showMsg('Thành công', 'Đã lưu biên bản an toàn thực phẩm.');
    } catch {
      showMsg('Lỗi', 'Không thể lưu biên bản an toàn.');
    } finally {
      setDangLuuAT(false);
    }
  };

  return (
    <View style={s.container}>
      <View style={s.tabBar}>
        {[
          { id: 'THUC_DON', ten: 'Thực đơn & quy đổi' },
          { id: 'XUAT_AN', ten: 'Xuất ăn ngày' },
          { id: 'AN_TOAN', ten: 'An toàn TP' },
        ].map((t) => (
          <TouchableOpacity key={t.id} style={[s.tabItem, tabActive === t.id && s.tabItemActive]} onPress={() => setTabActive(t.id)}>
            <Text style={[s.tabText, tabActive === t.id && s.tabTextActive]}>{t.ten}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tabActive === 'THUC_DON' && (
        <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent}>
          <Text style={s.pageTitle}>Thực đơn mã hóa và cung ứng dinh dưỡng</Text>
          <Text style={s.pageSub}>Quản lý thực đơn theo mã bệnh lý, thành phần dinh dưỡng và quy đổi thực phẩm theo thực hành bệnh viện.</Text>

          <View style={s.card}>
            <Text style={s.cardTitle}>Thông tin tuần</Text>
            <TextInput style={s.input} placeholder="Tuần 1 - Quý 2/2026" value={tuanThucDon} onChangeText={setTuanThucDon} />
            <Text style={s.label}>Chọn menu mẫu theo chế độ</Text>
            <View style={s.wrapRow}>
              {danhSachMenu.map(([ma, menu]) => (
                <TouchableOpacity key={ma} style={[s.badge, maMauChon === ma && s.badgeActive]} onPress={() => setMaMauChon(ma)}>
                  <Text style={[s.badgeText, maMauChon === ma && s.badgeTextActive]}>{menu.ma_thuc_don || ma}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {menuMau && (
              <View style={s.menuMauBox}>
                <Text style={s.menuMauCode}>{menuMau.ma_thuc_don || maMauChon}</Text>
                <Text style={s.menuMauTitle}>{menuMau.ten}</Text>
                <Text style={s.menuMauMeta}>Tổng năng lượng: {menuMau.tong_nang_luong_kcal || '-'} kcal/ngày</Text>
                {menuMau.thanh_phan_dinh_duong && (
                  <Text style={s.menuMauMeta}>
                    {'P-L-G: '}
                    {menuMau.thanh_phan_dinh_duong.protein_g}g - {menuMau.thanh_phan_dinh_duong.lipid_g}g - {menuMau.thanh_phan_dinh_duong.glucid_g}g
                    {' · Xơ '}{menuMau.thanh_phan_dinh_duong.xo_g}g · Nước {menuMau.thanh_phan_dinh_duong.nuoc_ml}ml
                  </Text>
                )}
                {menuMau.vi_chat_diem_nhan && (
                  <Text style={s.menuMauMeta}>Vi chất trọng tâm: {Object.entries(menuMau.vi_chat_diem_nhan).map(([k, v]) => `${k} ${v}`).join(' · ')}</Text>
                )}
                {BUA_AN.map((b) => (
                  <Text key={b} style={s.menuMauLine}>{b}: {menuMau.ngay_mau[b] || '-'}</Text>
                ))}
                <TouchableOpacity style={s.secondaryBtn} onPress={apDungMenuMau}>
                  <Text style={s.secondaryBtnText}>Áp dụng menu mẫu cho cả tuần</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={s.card}>
            <Text style={s.cardTitle}>Lưới thực đơn 7 ngày</Text>
            <ScrollView horizontal>
              <View>
                <View style={[s.gridRow, s.gridHeader]}>
                  <View style={s.cellNgày}><Text style={s.gridHeadText}>Ngày</Text></View>
                  {BUA_AN.map((b) => (
                    <View key={b} style={s.cell}><Text style={s.gridHeadText}>{b}</Text></View>
                  ))}
                </View>
                {NGAY_TRONG_TUAN.map((ngay, idx) => (
                  <View key={ngay} style={[s.gridRow, idx % 2 === 0 && s.gridEven]}>
                    <View style={s.cellNgày}><Text style={s.gridDay}>{ngay}</Text></View>
                    {BUA_AN.map((b) => (
                      <View key={b} style={s.cell}>
                        <TextInput style={s.inputMini} value={thucDon[ngay]?.[b] || ''} onChangeText={(v) => capNhatThucDon(ngay, b, v)} multiline />
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>

          <View style={s.card}>
            <Text style={s.cardTitle}>Thông tin mã hóa thực đơn</Text>
            <Text style={s.codeHint}>Mỗi thực đơn được gắn mã riêng để thống nhất giữa bác sĩ, khoa dinh dưỡng và nhà bếp.</Text>
            {danhSachMenu.map(([ma, menu]) => (
              <View key={`meta-${ma}`} style={[s.codeCard, maMauChon === ma && s.codeCardActive]}>
                <View style={s.codeHeadRow}>
                  <Text style={s.codeBadge}>{menu.ma_thuc_don || ma}</Text>
                  <Text style={s.codeName}>{menu.ten}</Text>
                </View>
                <Text style={s.codeMeta}>{menu.tong_nang_luong_kcal || '-'} kcal/ngày</Text>
                {menu.thanh_phan_dinh_duong && (
                  <Text style={s.codeMeta}>Đạm {menu.thanh_phan_dinh_duong.protein_g}g · Glucid {menu.thanh_phan_dinh_duong.glucid_g}g · Lipid {menu.thanh_phan_dinh_duong.lipid_g}g</Text>
                )}
              </View>
            ))}
          </View>

          <View style={s.card}>
            <Text style={s.cardTitle}>Bảng quy đổi thực phẩm trong ngày</Text>
            {BANG_QUY_DOI_THUC_PHAM.map((item) => (
              <View key={item.nhom} style={s.exchangeRow}>
                <Text style={s.exchangeLeft}>{item.nhom} ({item.don_vi})</Text>
                <Text style={s.exchangeRight}>{item.quy_doi}</Text>
              </View>
            ))}
          </View>

          {/* ─── AI THỰC ĐƠN CÁ THỂ HÓA ─────────────────────────── */}
          <TouchableOpacity
            style={[s.aiToggleBtn, hienAIPanel && s.aiToggleBtnActive]}
            onPress={() => setHienAIPanel(p => !p)}
          >
            <Text style={[s.aiToggleBtnText, hienAIPanel && s.aiToggleBtnTextActive]}>
              {'🤖 AI Thực đơn cá thể hóa  '}{hienAIPanel ? '▲' : '▼'}
            </Text>
          </TouchableOpacity>

          {hienAIPanel && (
            <View style={s.aiCard}>
              <Text style={s.cardTitle}>{'🤖 Tạo thực đơn dinh dưỡng cá nhân hóa bằng AI'}</Text>
              <Text style={s.aiSubNote}>{'AI tính toán năng lượng, macronutrient và đề xuất thực đơn 1 ngày phù hợp chế độ ăn bệnh lý.'}</Text>
              <Text style={s.label}>Tên bệnh nhân</Text>
              <TextInput style={s.input} value={bnAI.tenBN} onChangeText={v => setBnAI(p => ({ ...p, tenBN: v }))} placeholder="VD: Nguyễn Văn A" />
              <View style={s.row2Col}>
                <View style={s.col}>
                  <Text style={s.label}>Tuổi (*)</Text>
                  <TextInput style={s.input} value={bnAI.tuoi} onChangeText={v => setBnAI(p => ({ ...p, tuoi: v }))} keyboardType="number-pad" placeholder="VD: 8" />
                </View>
                <View style={s.col}>
                  <Text style={s.label}>Cân nặng kg (*)</Text>
                  <TextInput style={s.input} value={bnAI.canNang} onChangeText={v => setBnAI(p => ({ ...p, canNang: v }))} keyboardType="decimal-pad" placeholder="VD: 25" />
                </View>
              </View>
              <View style={s.row2Col}>
                <View style={s.col}>
                  <Text style={s.label}>Chiều cao cm</Text>
                  <TextInput style={s.input} value={bnAI.chieuCao} onChangeText={v => setBnAI(p => ({ ...p, chieuCao: v }))} keyboardType="decimal-pad" placeholder="VD: 120" />
                </View>
                <View style={s.col}>
                  <Text style={s.label}>Chế độ ăn</Text>
                  <View style={s.wrapRow}>
                    {CHE_DO_AN_BENH_LY.map(c => (
                      <TouchableOpacity key={c.ma} style={[s.badge, bnAI.cheDoAn === c.ma && s.badgeActive]} onPress={() => setBnAI(p => ({ ...p, cheDoAn: c.ma }))}>
                        <Text style={[s.badgeText, bnAI.cheDoAn === c.ma && s.badgeTextActive]}>{c.ma_byt}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
              <Text style={s.label}>Dị ứng / Kiêng ăn</Text>
              <TextInput style={s.input} value={bnAI.diUng} onChangeText={v => setBnAI(p => ({ ...p, diUng: v }))} placeholder="VD: Hải sản, sữa bò..." />
              <Text style={s.label}>Ghi chú lâm sàng</Text>
              <TextInput style={[s.input, { minHeight: 60 }]} multiline value={bnAI.ghiChu} onChangeText={v => setBnAI(p => ({ ...p, ghiChu: v }))} placeholder="VD: Hậu phẫu ngày 2, ăn mềm lỏng, tăng đạm..." />
              <TouchableOpacity style={[s.aiBtnGoi, dangGoiAI && s.disabled]} onPress={goiAIThucDon} disabled={dangGoiAI}>
                <Text style={s.aiBtnGoiText}>{dangGoiAI ? '⏳ AI đang tính toán thực đơn...' : '🤖 Tạo thực đơn cá nhân hóa'}</Text>
              </TouchableOpacity>
              {!!aiKetQua && (
                <View style={s.aiResultBox}>
                  <Text style={s.aiResultTitle}>{'📋 Thực đơn từ AI dinh dưỡng'}</Text>
                  <Text style={s.aiResultText}>{aiKetQua}</Text>
                  <TouchableOpacity style={s.aiApplyBtn} onPress={apDungMenuAI}>
                    <Text style={s.aiApplyBtnText}>{'📥 Áp dụng vào lưới thực đơn 7 ngày'}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          <TouchableOpacity style={[s.primaryBtn, dangLuuThucDon && s.disabled]} onPress={luuThucDonTuan} disabled={dangLuuThucDon}>
            <Text style={s.primaryBtnText}>{dangLuuThucDon ? 'Đang lưu...' : 'Lưu kế hoạch thực đơn + bảng quy đổi'}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {tabActive === 'XUAT_AN' && (
        <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent}>
          <Text style={s.pageTitle}>Xuất ăn theo mã chế độ ăn</Text>
          <View style={s.card}>
            <Text style={s.label}>Ngày xuất</Text>
            <TextInput style={s.input} value={ngayXuat} onChangeText={setNgayXuat} placeholder="30/03/2026" />
            {CHE_DO_AN_BENH_LY.map((c) => (
              <View key={c.ma} style={s.qtyRow}>
                <Text style={[s.qtyCode, { backgroundColor: c.mau }]}>{c.ma_byt}</Text>
                <Text style={s.qtyName}>{c.ten}</Text>
                <TextInput style={s.qtyInput} value={String(soLuongXuat[c.ma_byt] || '')} keyboardType="number-pad" onChangeText={(v) => setSoLuongXuat((p) => ({ ...p, [c.ma_byt]: parseInt(v, 10) || 0 }))} />
              </View>
            ))}
            <Text style={s.total}>Tổng suất: {tongXuat}</Text>
          </View>

          <View style={s.card}>
            <Text style={s.cardTitle}>Phân bổ suất ăn đến khoa lâm sàng</Text>
            {phanBoKhoa.map((item, index) => (
              <View key={item.id} style={s.distributionCard}>
                <View style={s.distributionHeader}>
                  <Text style={s.distributionTitle}>Khoa #{index + 1}</Text>
                  {phanBoKhoa.length > 1 ? (
                    <TouchableOpacity onPress={() => setPhanBoKhoa((prev) => prev.filter((row) => row.id !== item.id))}>
                      <Text style={s.removeText}>Xóa</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
                <TextInput style={s.input} value={item.khoaPhong} onChangeText={(v) => setPhanBoKhoa((prev) => prev.map((row) => row.id === item.id ? { ...row, khoaPhong: v } : row))} placeholder="Nội tổng quát / Ngoại / ICU..." />
                <TextInput style={[s.input, { marginTop: 8 }]} value={String(item.soSuat || '')} keyboardType="number-pad" onChangeText={(v) => setPhanBoKhoa((prev) => prev.map((row) => row.id === item.id ? { ...row, soSuat: parseInt(v, 10) || 0 } : row))} placeholder="Số suất cấp cho khoa" />
              </View>
            ))}
            <TouchableOpacity style={s.secondaryBtn} onPress={() => setPhanBoKhoa((prev) => [...prev, { id: `KHOA_${Date.now()}`, khoaPhong: '', soSuat: 0 }])}>
              <Text style={s.secondaryBtnText}>+ Thêm khoa nhận suất ăn</Text>
            </TouchableOpacity>
            <Text style={s.totalSub}>Đã phân bổ đến khoa: {tongPhanBoKhoa} suất</Text>
          </View>

          <View style={s.card}>
            <Text style={s.cardTitle}>Phân bổ trực tiếp đến người bệnh</Text>
            {phanBoNguoiBenh.map((item, index) => (
              <View key={item.id} style={s.distributionCard}>
                <View style={s.distributionHeader}>
                  <Text style={s.distributionTitle}>Người bệnh #{index + 1}</Text>
                  {phanBoNguoiBenh.length > 1 ? (
                    <TouchableOpacity onPress={() => setPhanBoNguoiBenh((prev) => prev.filter((row) => row.id !== item.id))}>
                      <Text style={s.removeText}>Xóa</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
                <View style={s.row2Col}>
                  <View style={s.col}><TextInput style={s.input} value={item.tenBN} onChangeText={(v) => setPhanBoNguoiBenh((prev) => prev.map((row) => row.id === item.id ? { ...row, tenBN: v } : row))} placeholder="Tên người bệnh" /></View>
                  <View style={s.col}><TextInput style={s.input} value={item.maBN} onChangeText={(v) => setPhanBoNguoiBenh((prev) => prev.map((row) => row.id === item.id ? { ...row, maBN: v } : row))} placeholder="Mã BN" /></View>
                </View>
                <View style={[s.row2Col, { marginTop: 8 }]}>
                  <View style={s.col}><TextInput style={s.input} value={item.khoaPhong} onChangeText={(v) => setPhanBoNguoiBenh((prev) => prev.map((row) => row.id === item.id ? { ...row, khoaPhong: v } : row))} placeholder="Khoa đang điều trị" /></View>
                  <View style={s.col}><TextInput style={s.input} value={String(item.soSuat || '')} keyboardType="number-pad" onChangeText={(v) => setPhanBoNguoiBenh((prev) => prev.map((row) => row.id === item.id ? { ...row, soSuat: parseInt(v, 10) || 0 } : row))} placeholder="Số suất" /></View>
                </View>
              </View>
            ))}
            <TouchableOpacity style={s.secondaryBtn} onPress={() => setPhanBoNguoiBenh((prev) => [...prev, { id: `BN_${Date.now()}`, tenBN: '', maBN: '', khoaPhong: '', soSuat: 0 }])}>
              <Text style={s.secondaryBtnText}>+ Thêm người bệnh nhận suất ăn</Text>
            </TouchableOpacity>
            <Text style={s.totalSub}>Đã phân bổ đến người bệnh: {tongPhanBoNguoiBenh} suất</Text>
            <Text style={s.totalSub}>Còn chưa phân bổ: {Math.max(tongXuat - tongPhanBoKhoa - tongPhanBoNguoiBenh, 0)} suất</Text>
          </View>

          <TouchableOpacity style={[s.primaryBtn, dangLuuXuat && s.disabled]} onPress={luuXuatAnNgày} disabled={dangLuuXuat}>
            <Text style={s.primaryBtnText}>{dangLuuXuat ? 'Đang lưu...' : 'Lưu phiếu xuất ăn ngày'}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {tabActive === 'AN_TOAN' && (
        <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent}>
          <Text style={s.pageTitle}>An toàn thực phẩm và nhiệt độ vận chuyển</Text>
          {canhBaoNhiet && (
            <View style={s.warnBox}>
              <Text style={s.warnText}>Cảnh báo: nhiệt độ thức ăn nóng phải {'>='} {NHIET_DO_AN_TOAN.thuc_an_nong_min} độ C.</Text>
            </View>
          )}
          <View style={s.card}>
            <Text style={s.label}>Ngày</Text>
            <TextInput style={s.input} value={atBienBan.ngay} onChangeText={(v) => setAtBienBan((p) => ({ ...p, ngay: v }))} />
            <Text style={s.label}>Bữa</Text>
            <View style={s.wrapRow}>
              {['Sáng', 'Trưa', 'Chiều'].map((b) => (
                <TouchableOpacity key={b} style={[s.badge, atBienBan.bua === b && s.badgeActive]} onPress={() => setAtBienBan((p) => ({ ...p, bua: b }))}>
                  <Text style={[s.badgeText, atBienBan.bua === b && s.badgeTextActive]}>{b}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={s.label}>Khu vực</Text>
            <TextInput style={s.input} value={atBienBan.khu_vuc} onChangeText={(v) => setAtBienBan((p) => ({ ...p, khu_vuc: v }))} />
            <View style={s.row2Col}>
              <View style={s.col}>
                <Text style={s.label}>Nhiệt độ giao</Text>
                <TextInput style={s.input} value={atBienBan.nhiet_do_giao} onChangeText={(v) => setAtBienBan((p) => ({ ...p, nhiet_do_giao: v }))} keyboardType="decimal-pad" />
              </View>
              <View style={s.col}>
                <Text style={s.label}>Nhiệt độ nhận</Text>
                <TextInput style={s.input} value={atBienBan.nhiet_do_nhan} onChangeText={(v) => setAtBienBan((p) => ({ ...p, nhiet_do_nhan: v }))} keyboardType="decimal-pad" />
              </View>
            </View>
            <Text style={s.label}>Người giao / người nhận</Text>
            <View style={s.row2Col}>
              <View style={s.col}><TextInput style={s.input} value={atBienBan.nguoi_giao} onChangeText={(v) => setAtBienBan((p) => ({ ...p, nguoi_giao: v }))} /></View>
              <View style={s.col}><TextInput style={s.input} value={atBienBan.nguoi_nhan} onChangeText={(v) => setAtBienBan((p) => ({ ...p, nguoi_nhan: v }))} /></View>
            </View>
            <Text style={s.label}>Ghi chú</Text>
            <TextInput style={[s.input, { minHeight: 70 }]} multiline value={atBienBan.ghi_chu} onChangeText={(v) => setAtBienBan((p) => ({ ...p, ghi_chu: v }))} />
          </View>
          <TouchableOpacity style={[s.primaryBtn, dangLuuAT && s.disabled]} onPress={luuBienBan} disabled={dangLuuAT}>
            <Text style={s.primaryBtnText}>{dangLuuAT ? 'Đang lưu...' : 'Lưu biên bản an toàn'}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E8F0F7' },
  tabBar: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.45)', backgroundColor: 'rgba(255,255,255,0.42)' },
  tabItem: { flex: 1, paddingVertical: 11, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabItemActive: { borderBottomColor: MAU_SAC.chinh, backgroundColor: 'rgba(255,255,255,0.32)' },
  tabText: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#5B6B7F' },
  tabTextActive: { color: MAU_SAC.chinh, fontWeight: '700' },

  scroll: { flex: 1 },
  scrollContent: { padding: 14 },
  pageTitle: { fontFamily: FONT_CHU.chinh, fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  pageSub: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginBottom: 10 },

  card: { backgroundColor: 'rgba(255,255,255,0.58)', borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.52)', padding: 12, marginBottom: 10, boxShadow: '0px 10px 30px rgba(148,163,184,0.18)', elevation: 4 },
  cardTitle: { fontFamily: FONT_CHU.chinh, fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 8 },
  label: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginBottom: 4, marginTop: 6 },
  input: { backgroundColor: 'rgba(255,255,255,0.62)', borderWidth: 1, borderColor: 'rgba(148,163,184,0.28)', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 7, fontFamily: FONT_CHU.chinh, color: '#0F172A' },

  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: { borderWidth: 1, borderColor: 'rgba(148,163,184,0.28)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 7, backgroundColor: 'rgba(255,255,255,0.5)' },
  badgeActive: { borderColor: MAU_SAC.chinh, backgroundColor: 'rgba(14,165,233,0.12)' },
  badgeText: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000' },
  badgeTextActive: { color: MAU_SAC.chinh, fontWeight: '700' },

  menuMauBox: { marginTop: 8, borderWidth: 1, borderColor: 'rgba(34,197,94,0.2)', borderRadius: 16, backgroundColor: 'rgba(240,253,244,0.55)', padding: 10 },
  menuMauCode: { alignSelf: 'flex-start', backgroundColor: '#166534', color: '#FFF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden', fontFamily: FONT_CHU.chinh, fontSize: 11, fontWeight: '700', marginBottom: 6 },
  menuMauTitle: { fontFamily: FONT_CHU.chinh, fontWeight: '700', color: '#166534', marginBottom: 4 },
  menuMauMeta: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#166534', marginBottom: 4, lineHeight: 16 },
  menuMauLine: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#166534', paddingVertical: 2 },

  codeHint: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000', marginBottom: 8 },
  codeCard: { borderWidth: 1, borderColor: 'rgba(148,163,184,0.25)', borderRadius: 14, padding: 10, marginBottom: 8, backgroundColor: 'rgba(255,255,255,0.42)' },
  codeCardActive: { borderColor: '#0EA5E9', backgroundColor: 'rgba(14,165,233,0.08)' },
  codeHeadRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  codeBadge: { backgroundColor: '#0F172A', color: '#FFF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, overflow: 'hidden', fontFamily: FONT_CHU.chinh, fontSize: 10, fontWeight: '700' },
  codeName: { flex: 1, fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '700', color: '#1E293B' },
  codeMeta: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000', lineHeight: 16 },

  gridRow: { flexDirection: 'row' },
  gridHeader: { backgroundColor: MAU_SAC.chinh },
  gridEven: { backgroundColor: 'rgba(255,255,255,0.32)' },
  cellNgày: { width: 80, padding: 6, justifyContent: 'center', borderRightWidth: 1, borderColor: '#E2E8F0' },
  cell: { width: 130, borderTopWidth: 1, borderRightWidth: 1, borderColor: '#E2E8F0', padding: 4 },
  gridHeadText: { color: '#FFF', fontFamily: FONT_CHU.chinh, fontWeight: '700', fontSize: 11, textAlign: 'center' },
  gridDay: { fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000', textAlign: 'center', fontWeight: '700' },
  inputMini: { minHeight: 52, textAlignVertical: 'top', fontFamily: FONT_CHU.chinh, fontSize: 11, color: '#000000', padding: 3 },

  exchangeRow: { borderBottomWidth: 1, borderColor: 'rgba(226,232,240,0.7)', paddingVertical: 8 },
  exchangeLeft: { fontFamily: FONT_CHU.chinh, fontSize: 12, fontWeight: '700', color: '#1E293B' },
  exchangeRight: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginTop: 2 },

  qtyRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 7, borderBottomWidth: 1, borderColor: '#F1F5F9' },
  qtyCode: { color: '#FFF', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, marginRight: 8, fontFamily: FONT_CHU.chinh, fontWeight: '700', fontSize: 11 },
  qtyName: { flex: 1, fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000' },
  qtyInput: { width: 64, textAlign: 'center', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, paddingVertical: 6, backgroundColor: '#F8FAFC', fontFamily: FONT_CHU.chinh },
  total: { marginTop: 10, fontFamily: FONT_CHU.chinh, fontWeight: '700', color: MAU_SAC.chinh },
  totalSub: { marginTop: 8, fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#475569' },
  distributionCard: { borderWidth: 1, borderColor: 'rgba(148,163,184,0.22)', borderRadius: 16, padding: 12, backgroundColor: 'rgba(255,255,255,0.82)', marginBottom: 10 },
  distributionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  distributionTitle: { fontFamily: FONT_CHU.chinh, fontSize: 13, fontWeight: '700', color: '#0F172A' },
  removeText: { fontFamily: FONT_CHU.chinh, fontSize: 11, fontWeight: '700', color: '#DC2626' },

  warnBox: { backgroundColor: 'rgba(254,242,242,0.72)', borderColor: '#EF4444', borderWidth: 1, borderRadius: 14, padding: 10, marginBottom: 10 },
  warnText: { color: '#991B1B', fontFamily: FONT_CHU.chinh, fontWeight: '700', fontSize: 12 },

  row2Col: { flexDirection: 'row', gap: 10 },
  col: { flex: 1 },

  primaryBtn: { backgroundColor: '#0F766E', borderRadius: 16, paddingVertical: 12, alignItems: 'center', marginBottom: 20, boxShadow: '0px 10px 20px rgba(15,118,110,0.18)', elevation: 3 },
  primaryBtnText: { color: '#FFF', fontFamily: FONT_CHU.chinh, fontWeight: '700' },
  secondaryBtn: { marginTop: 8, borderWidth: 1, borderColor: 'rgba(14,165,233,0.32)', borderRadius: 14, paddingVertical: 8, alignItems: 'center', backgroundColor: 'rgba(239,246,255,0.62)' },
  secondaryBtnText: { fontFamily: FONT_CHU.chinh, color: '#0C4A6E', fontWeight: '700', fontSize: 12 },
  disabled: { opacity: 0.5 },

  // ── AI PANEL ────────────────────────────────────────────────
  aiToggleBtn: { borderWidth: 1.5, borderColor: '#6D28D9', borderRadius: 16, paddingVertical: 12, alignItems: 'center', marginBottom: 10, backgroundColor: 'rgba(245,243,255,0.65)' },
  aiToggleBtnActive: { backgroundColor: '#EDE9FE', borderColor: '#5B21B6' },
  aiToggleBtnText: { fontFamily: FONT_CHU.chinh, fontSize: 14, fontWeight: '700', color: '#6D28D9' },
  aiToggleBtnTextActive: { color: '#5B21B6' },
  aiCard: { backgroundColor: 'rgba(255,255,255,0.5)', borderWidth: 1, borderColor: '#C4B5FD', borderRadius: 20, padding: 14, marginBottom: 10 },
  aiSubNote: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#000000', marginBottom: 10, lineHeight: 18 },
  aiBtnGoi: { backgroundColor: '#7C3AED', borderRadius: 12, paddingVertical: 13, alignItems: 'center', marginTop: 12, marginBottom: 4 },
  aiBtnGoiText: { color: '#FFF', fontFamily: FONT_CHU.chinh, fontWeight: '700', fontSize: 14 },
  aiResultBox: { marginTop: 12, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#C4B5FD', borderRadius: 12, padding: 12 },
  aiResultTitle: { fontFamily: FONT_CHU.chinh, fontSize: 14, fontWeight: '700', color: '#5B21B6', marginBottom: 8 },
  aiResultText: { fontFamily: FONT_CHU.chinh, fontSize: 12, color: '#1E293B', lineHeight: 20 },
  aiApplyBtn: { marginTop: 12, backgroundColor: '#059669', borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  aiApplyBtnText: { color: '#FFF', fontFamily: FONT_CHU.chinh, fontWeight: '700', fontSize: 13 },
});

