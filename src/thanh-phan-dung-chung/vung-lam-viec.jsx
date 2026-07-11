import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { PHAN_HE_HE_THONG, MAU_SAC } from '../cau-hinh/hang-so-he-thong';
import { kiemTraQuyenPhanHe } from '../cau-hinh/phan-quyen-nguoi-dung';
import { layThongTinNguoiDung } from '../kho-du-lieu/luu-tru-nguoi-dung';

class ModuleErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error(`ModuleErrorBoundary(${this.props.moduleName}):`, error, info);
  }

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    return (
      <View style={styles.errorBox}>
        <Text style={styles.errorTitle}>Lỗi trong phân hệ {this.props.moduleName}</Text>
        <Text style={styles.errorText}>{String(this.state.error?.message || this.state.error)}</Text>
      </View>
    );
  }
}

function renderModuleTaiThatBai(moduleName, error) {
  return (
    <View style={styles.errorBox}>
      <Text style={styles.errorTitle}>Không thể tải phân hệ {moduleName}</Text>
      <Text style={styles.errorText}>{String(error?.message || error)}</Text>
    </View>
  );
}

function renderDinhDuong() {
  try {
    const ManHinhDinhDuong = require('../phan-he/cdss-dinh-duong/cdss_ManHinhChinh').default;
    if (!ManHinhDinhDuong) {
      return <Text style={styles.loadingText}>Đang tải module Dinh Dưỡng...</Text>;
    }

    return (
      <ModuleErrorBoundary moduleName="Dinh Duong">
        <ManHinhDinhDuong />
      </ModuleErrorBoundary>
    );
  } catch (error) {
    console.error('Tải module Dinh Dưỡng thất bại:', error);
    return renderModuleTaiThatBai('Dinh Duong', error);
  }
}

function renderGiaoBan() {
  try {
    const ManHinhGiaoBan = require('../phan-he/giao-ban/gb_ManHinhChinh').default;
    if (!ManHinhGiaoBan) {
      return <Text style={styles.loadingText}>Đang tải module Giao Ban...</Text>;
    }

    return (
      <ModuleErrorBoundary moduleName="Giao Ban">
        <ManHinhGiaoBan />
      </ModuleErrorBoundary>
    );
  } catch (error) {
    console.error('Tải module Giao Ban thất bại:', error);
    return renderModuleTaiThatBai('Giao Ban', error);
  }
}

function renderClinicalPathway() {
  try {
    const ManHinhClinicalPathway = require('../phan-he/clinical-pathway/cp_ManHinhChinh').default;
    if (!ManHinhClinicalPathway) {
      return <Text style={styles.loadingText}>Đang tải module Clinical Pathway...</Text>;
    }

    return (
      <ModuleErrorBoundary moduleName="Clinical Pathway">
        <ManHinhClinicalPathway />
      </ModuleErrorBoundary>
    );
  } catch (error) {
    console.error('Tải module Clinical Pathway thất bại:', error);
    return renderModuleTaiThatBai('Clinical Pathway', error);
  }
}

function renderTiepNhanKhachHang() {
  try {
    const ManHinhTNKH = require('../phan-he/tiep-nhan-khach-hang/tnkh_ManHinhChinh').default;
    return (
      <ModuleErrorBoundary moduleName="Tiếp nhận khách hàng">
        <ManHinhTNKH />
      </ModuleErrorBoundary>
    );
  } catch (error) {
    return renderModuleTaiThatBai('Tiếp nhận khách hàng', error);
  }
}

function PlaceholderPhanHe({ phanHeId }) {
  const meta = PHAN_HE_HE_THONG.find((item) => item.id === phanHeId);
  const trangThai = meta?.trangThai || 'coming-soon';
  const labelTrangThai = trangThai === 'beta' ? 'Phiên bản beta' : 'Đang phát triển';

  return (
    <View style={styles.placeholder}>
      <Text style={styles.placeholderIcon}>{meta?.icon || '🏗️'}</Text>
      <Text style={styles.placeholderTitle}>{meta?.ten || phanHeId}</Text>
      <Text style={styles.placeholderBadge}>{labelTrangThai}</Text>
      <Text style={styles.placeholderText}>
        Phân hệ này đã được đăng ký trên menu hệ thống và sẽ được triển khai trong các sprint tiếp theo.
      </Text>
      <Text style={styles.placeholderHint}>
        Hiện tại bạn có thể sử dụng: Giao ban, CDSS dinh dưỡng và Clinical pathway.
      </Text>
    </View>
  );
}

function KhongCoQuyen({ phanHeId }) {
  const meta = PHAN_HE_HE_THONG.find((item) => item.id === phanHeId);
  return (
    <View style={styles.errorBox}>
      <Text style={styles.errorTitle}>Không có quyền truy cập</Text>
      <Text style={styles.errorText}>
        Tài khoản hiện tại không được phép mở phân hệ {meta?.ten || phanHeId}.
      </Text>
    </View>
  );
}

export default function VungLamViec({ moduleHienTai, phanHeHienTai }) {
  const phanHe = moduleHienTai || phanHeHienTai;
  const nguoiDung = layThongTinNguoiDung();

  if (!kiemTraQuyenPhanHe(nguoiDung.chucVu, phanHe)) {
    return <KhongCoQuyen phanHeId={phanHe} />;
  }

  const renderNoiDung = () => {
    switch (phanHe) {
      case 'DINH_DUONG':
      case 'DinhDuong':
      case 'CDSS_DINH_DUONG':
        return renderDinhDuong();

      case 'GIAO_BAN':
      case 'GiaoBan':
        return renderGiaoBan();

      case 'LIEN_KET':
      case 'CLINICAL_PATHWAY':
      case 'ClinicalPathway':
        return renderClinicalPathway();

      case 'TNKH':
        return renderTiepNhanKhachHang();

      default:
        return <PlaceholderPhanHe phanHeId={phanHe} />;
    }
  };

  return <View style={styles.container}>{renderNoiDung()}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    overflow: Platform.OS === 'web' ? 'auto' : 'visible',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  placeholderIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  placeholderTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: MAU_SAC.chinh,
    marginBottom: 8,
    textAlign: 'center',
  },
  placeholderBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 16,
  },
  placeholderText: {
    fontSize: 15,
    color: '#334155',
    textAlign: 'center',
    maxWidth: 520,
    lineHeight: 22,
    marginBottom: 8,
  },
  placeholderHint: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    maxWidth: 520,
    lineHeight: 20,
  },
  loadingText: {
    padding: 20,
    fontSize: 16,
    color: '#2563EB',
    textAlign: 'center',
  },
  errorBox: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF1F2',
  },
  errorTitle: {
    marginBottom: 10,
    color: '#BE123C',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  errorText: {
    maxWidth: 900,
    color: '#881337',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
});
