import React, { useMemo } from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';

import { PHAN_HE_HE_THONG } from './src/cau-hinh/hang-so-he-thong';
import { locPhanHeTheoQuyen } from './src/cau-hinh/phan-quyen-nguoi-dung';
import DieuHuongTong from './src/dieu-huong/dieu-huong-tong';
import { layThongTinNguoiDung } from './src/kho-du-lieu/luu-tru-nguoi-dung';
import NenBoiCanhMorph from './src/thanh-phan-dung-chung/nen-boi-canh-morph';
import VungLamViec from './src/thanh-phan-dung-chung/vung-lam-viec';
import { usePersistentWebRouteState } from './src/tien-ich/dieu-huong-web';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('AppErrorBoundary:', error, info);
  }

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    return (
      <View style={styles.errorWrap}>
        <Text style={styles.errorTitle}>Ứng dụng gặp lỗi runtime</Text>
        <Text style={styles.errorText}>{String(this.state.error?.message || this.state.error)}</Text>
      </View>
    );
  }
}

export default function App() {
  const nguoiDung = layThongTinNguoiDung();
  const phanHeDuocPhep = useMemo(
    () => locPhanHeTheoQuyen(nguoiDung.chucVu, PHAN_HE_HE_THONG),
    [nguoiDung.chucVu],
  );
  const allowedIds = phanHeDuocPhep.map((item) => item.id);
  const defaultModule = allowedIds.includes('GIAO_BAN') ? 'GIAO_BAN' : (allowedIds[0] || 'GIAO_BAN');

  const [phanHeHienTai, setPhanHeHienTai] = usePersistentWebRouteState(
    'module',
    defaultModule,
    allowedIds,
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <AppErrorBoundary>
        <NenBoiCanhMorph>
          <DieuHuongTong
            phanHeHienTai={phanHeHienTai}
            setPhanHeHienTai={setPhanHeHienTai}
          >
            <VungLamViec moduleHienTai={phanHeHienTai} />
          </DieuHuongTong>
        </NenBoiCanhMorph>
      </AppErrorBoundary>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  errorWrap: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF1F2',
  },
  errorTitle: {
    marginBottom: 12,
    color: '#BE123C',
    fontSize: 22,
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
