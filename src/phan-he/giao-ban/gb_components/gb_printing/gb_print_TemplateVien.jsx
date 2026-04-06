/**
 * FILE: gb_print_TemplateVien.jsx
 * SỬA LỖI #1: Import đúng tên GB_PRINT_CSS_STRING từ gb_print_Styles.js
 * SỬA LỖI #5: Thêm guard Platform.OS === 'web' thay vì typeof window
 *             để tránh crash trên mobile (iOS/Android không có window.print)
 *
 * KIẾN TRÚC: Component này vừa là Preview (hiển thị trong app) 
 *            vừa là nguồn HTML để gb_service_Printing.js in ra giấy.
 */

import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { GB_PRINT_CSS_STRING } from './gb_print_Styles'; // ✅ Đã sửa tên import

const PREVIEW_FONT_FAMILY = Platform.select({
  ios: 'Arial',
  android: 'sans-serif',
  web: 'Arial, "Helvetica Neue", Helvetica, sans-serif',
  default: 'sans-serif',
});

export default function gb_print_TemplateVien({ dataKpi = {}, dataDirectives = [] }) {
  const ngayIn = new Date().toLocaleDateString('vi-VN');

  // ✅ Dùng Platform.OS thay vì typeof window — chuẩn React Native
  if (Platform.OS !== 'web') {
    // Trên mobile: hiển thị bản text đơn giản, không có CSS print
    return (
      <View style={styles.container}>
        <Text style={styles.hospitalName}>TẬP ĐOÀN Y TẾ PHƯƠNG CHÂU</Text>
        <Text style={styles.mainTitle}>BIÊN BẢN GIAO BAN TOÀN VIỆN</Text>
        <Text style={styles.dateText}>Ngày {ngayIn}</Text>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>I. CHỈ SỐ VẬN HÀNH (24H):</Text>
          <Text style={styles.bodyText}>- Hiện diện nội trú: {dataKpi.hienDien ?? '---'} BN</Text>
          <Text style={styles.bodyText}>- Nhập viện: {dataKpi.nhapVien ?? '---'} ca</Text>
          <Text style={styles.bodyText}>- Xuất viện: {dataKpi.xuatVien ?? '---'} ca</Text>
          <Text style={styles.bodyText}>- Số ca sanh: {dataKpi.caSanh ?? '---'} (Mổ: {dataKpi.sanhMo ?? '---'})</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>II. CHỈ ĐẠO CỦA BAN GIÁM ĐỐC:</Text>
          {dataDirectives.length === 0
            ? <Text style={styles.bodyText}>Không có chỉ đạo mới.</Text>
            : dataDirectives.map((d, i) => (
                <Text key={i} style={styles.bodyText}>
                  {i + 1}. {d.noiDung} — {d.donVi}
                </Text>
              ))
          }
        </View>
      </View>
    );
  }

  // ✅ Trên Web: nhúng CSS print + render đầy đủ
  return (
    <View style={styles.container}>
      {/* CSS nhúng chỉ hoạt động trên Web */}
      <style dangerouslySetInnerHTML={{ __html: GB_PRINT_CSS_STRING }} />

      <View style={styles.printPage}>
        {/* TIÊU ĐỀ */}
        <Text style={styles.hospitalName}>TẬP ĐOÀN Y TẾ PHƯƠNG CHÂU</Text>
        <Text style={styles.mainTitle}>BIÊN BẢN GIAO BAN TOÀN VIỆN</Text>
        <Text style={styles.dateText}>Ngày {ngayIn}</Text>

        {/* PHẦN I: KPI VẬN HÀNH */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>I. CHỈ SỐ VẬN HÀNH (24H):</Text>
          <Text style={styles.bodyText}>- Hiện diện nội trú: {dataKpi.hienDien ?? '---'} BN</Text>
          <Text style={styles.bodyText}>- Nhập viện trong ngày: {dataKpi.nhapVien ?? '---'} ca</Text>
          <Text style={styles.bodyText}>- Xuất viện trong ngày: {dataKpi.xuatVien ?? '---'} ca</Text>
          <Text style={styles.bodyText}>- Số ca sanh (thường/mổ): {dataKpi.caSanh ?? '---'} / {dataKpi.sanhMo ?? '---'}</Text>
          <Text style={styles.bodyText}>- Sơ sinh: {dataKpi.soSinh ?? '---'} bé</Text>
          <Text style={styles.bodyText}>- Nguy kịch: {dataKpi.nguyKich ?? '0'} BN</Text>
        </View>

        {/* PHẦN II: CHỈ ĐẠO BGĐ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>II. CHỈ ĐẠO CỦA BAN GIÁM ĐỐC:</Text>
          {dataDirectives.length === 0
            ? <Text style={styles.bodyText}>Không có chỉ đạo mới trong phiên này.</Text>
            : dataDirectives.map((d, i) => (
                <Text key={i} style={styles.bodyText}>
                  {i + 1}. {d.noiDung}{d.donVi ? ` (Đơn vị: ${d.donVi})` : ''}
                  {d.han ? ` — Hạn: ${d.han}` : ''}
                </Text>
              ))
          }
        </View>

        {/* KÝ TÊN */}
        <View style={styles.signatureRow}>
          <View style={styles.signBox}>
            <Text style={styles.signTitle}>THƯ KÝ GIAO BAN</Text>
            <Text style={styles.signSpace}>{'\n\n\n'}</Text>
            <Text style={styles.signName}>(Ký và ghi rõ họ tên)</Text>
          </View>
          <View style={styles.signBox}>
            <Text style={styles.signTitle}>TRỰC LÃNH ĐẠO</Text>
            <Text style={styles.signSpace}>{'\n\n\n'}</Text>
            <Text style={styles.signName}>(Ký và ghi rõ họ tên)</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  printPage: { padding: 20 },
  hospitalName: {
    fontSize: 14, fontWeight: 'bold', textAlign: 'center',
    marginBottom: 4, fontFamily: PREVIEW_FONT_FAMILY
  },
  mainTitle: {
    fontSize: 18, fontWeight: 'bold', textAlign: 'center',
    marginTop: 8, marginBottom: 4, fontFamily: PREVIEW_FONT_FAMILY
  },
  dateText: {
    textAlign: 'center', fontStyle: 'italic',
    marginBottom: 20, color: '#000000', fontFamily: PREVIEW_FONT_FAMILY
  },
  section: { marginBottom: 18 },
  sectionTitle: {
    fontSize: 14, fontWeight: 'bold',
    marginBottom: 8, color: '#1E293B', fontFamily: PREVIEW_FONT_FAMILY
  },
  bodyText: {
    fontSize: 13, lineHeight: 22,
    marginBottom: 3, color: '#000000', fontFamily: PREVIEW_FONT_FAMILY
  },
  signatureRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    marginTop: 50
  },
  signBox: { alignItems: 'center', width: '40%' },
  signTitle: { fontWeight: 'bold', fontSize: 13, fontFamily: PREVIEW_FONT_FAMILY },
  signSpace: { fontSize: 13 },
  signName: {
    fontSize: 12, fontStyle: 'italic',
    color: '#000000', fontFamily: PREVIEW_FONT_FAMILY
  }
});

// ============================================================
// HÀM XUẤT HTML THUẦN (Dùng cho gb_service_Printing.js)
// ============================================================
export const generateHtmlVien = (data = {}, cssStyles = '', thoiGianChot = '') => {
  const { khoiLamSang = {}, khoiVanHanh = {}, khoiCanLamSang = {} } = data;
  const kpi = khoiLamSang.tongHop || {};
  const chiDaoList = khoiLamSang.chiDao || [];
  const ngayIn = new Date().toLocaleDateString('vi-VN');

  return `
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          ${cssStyles}
          body { font-family: "Times New Roman", "Liberation Serif", "DejaVu Serif", serif; }
          .header-top { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #E3007B; padding-bottom: 12px; margin-bottom: 20px; }
          .logo-name { font-size: 16pt; font-weight: bold; color: #E3007B; }
          .doc-title { text-align: center; flex: 1; }
          h1 { font-size: 20pt; margin: 0 0 6px 0; }
          .meta { font-size: 11pt; font-style: italic; color: #555; }
          h2 { font-size: 14pt; font-weight: bold; margin: 20px 0 8px; border-left: 4px solid #E3007B; padding-left: 10px; }
          p { margin: 4px 0; font-size: 13pt; line-height: 1.6; }
          .sig-row { display: flex; justify-content: space-around; margin-top: 60px; text-align: center; }
          .sig-box { width: 200px; }
          .sig-box b { font-size: 13pt; }
          .sig-space { height: 70px; }
          .sig-note { font-size: 11pt; font-style: italic; color: #555; }
        </style>
      </head>
      <body>
        <div class="header-top">
          <div class="logo-name">TĐYT PHƯƠNG CHÂU</div>
          <div class="doc-title">
            <h1>BIÊN BẢN GIAO BAN TOÀN VIỆN</h1>
            <div class="meta">Ngày: ${ngayIn} | Giờ chốt: ${thoiGianChot}</div>
          </div>
        </div>

        <h2>I. CHỈ SỐ VẬN HÀNH (24H)</h2>
        <p>- Hiện diện nội trú: <b>${kpi.hienDien ?? '---'}</b> BN</p>
        <p>- Nhập viện: <b>${kpi.nhapVien ?? '---'}</b> ca &nbsp;|&nbsp; Xuất viện: <b>${kpi.xuatVien ?? '---'}</b> ca</p>
        <p>- Số ca sanh thường / mổ: <b>${kpi.caSanh ?? '---'}</b> / <b>${kpi.sanhMo ?? '---'}</b></p>
        <p>- Sơ sinh: <b>${kpi.soSinh ?? '---'}</b> bé &nbsp;|&nbsp; Nguy kịch: <b>${kpi.nguyKich ?? '0'}</b> BN</p>

        <h2>II. CHỈ ĐẠO BAN GIÁM ĐỐC</h2>
        ${chiDaoList.length > 0
          ? `<ol>${chiDaoList.map(d => `<li>${d.noiDung}${d.donVi ? ` <i>(${d.donVi})</i>` : ''}</li>`).join('')}</ol>`
          : '<p><i>Không có chỉ đạo mới.</i></p>'
        }

        <h2>III. BÁO CÁO TÓM TẮT CÁC KHỐI</h2>
        <p>- Khối Lâm sàng: ${khoiLamSang.tomTat || 'Vận hành bình thường.'}</p>
        <p>- Khối Cận lâm sàng: ${khoiCanLamSang.tomTat || 'Vận hành bình thường.'}</p>
        <p>- Khối Vận hành: ${khoiVanHanh.tomTat || 'Vận hành bình thường.'}</p>

        <div class="sig-row">
          <div class="sig-box">
            <b>THƯ KÝ GIAO BAN</b>
            <div class="sig-space"></div>
            <div class="sig-note">(Ký và ghi rõ họ tên)</div>
          </div>
          <div class="sig-box">
            <b>TRỰC LÃNH ĐẠO</b>
            <div class="sig-space"></div>
            <div class="sig-note">(Ký và ghi rõ họ tên)</div>
          </div>
        </div>
      </body>
    </html>
  `;
};
