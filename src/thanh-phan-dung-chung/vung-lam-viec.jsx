import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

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

export default function VungLamViec({ moduleHienTai, phanHeHienTai }) {
  const phanHe = moduleHienTai || phanHeHienTai;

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

      default:
        return (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>Vui lòng chọn một phân hệ bên trái</Text>
          </View>
        );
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
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  placeholderText: {
    fontSize: 16,
    color: '#000000',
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

