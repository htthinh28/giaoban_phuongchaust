import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import ThanhBenPC from './thanh-ben-pc';
import ThanhDuoiMobile from './thanh-duoi-mobile';

export default function DieuHuongTong({ children, phanHeHienTai, setPhanHeHienTai }) {
  const { width } = useWindowDimensions();
  const laMayTinh = width > 1024;

  return (
    <View style={styles.container}>
      <View style={[styles.mainBody, { flexDirection: laMayTinh ? 'row' : 'column' }]}>
        {laMayTinh && Boolean(ThanhBenPC) && (
          <View style={styles.sidebarWrapper}>
            <ThanhBenPC
              phanHeHienTai={phanHeHienTai}
              setPhanHeHienTai={setPhanHeHienTai}
            />
          </View>
        )}

        <View style={styles.content}>
          <View style={styles.vungNguCanh}>{children ? children : <View style={styles.loadingBox} />}</View>
        </View>
      </View>

      {!laMayTinh && Boolean(ThanhDuoiMobile) && (
        <ThanhDuoiMobile
          phanHeHienTai={phanHeHienTai}
          setPhanHeHienTai={setPhanHeHienTai}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  mainBody: {
    flex: 1,
  },
  sidebarWrapper: {
    width: 260,
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
  },
  content: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
  },
  vungNguCanh: {
    flex: 1,
  },
  loadingBox: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
});
