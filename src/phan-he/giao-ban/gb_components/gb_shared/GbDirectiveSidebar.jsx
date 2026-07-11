import React, { useEffect, useState } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';

import { layDuLieu } from './TienIchLuuTru.jsx';
import BgdDirectiveBanner from './BgdDirectiveBanner.jsx';
import { docGiaTriDieuHuong } from '../../../../tien-ich/dieu-huong-web.js';

const KEY_ACTIVE = 'CHỈ_ĐẠO_ĐANG_CHẠY';

const INPUT_TAB_OPTIONS = ['LS', 'CLS', 'VH'];

const MAIN_TAB_UNIT_LABEL = {
  DASHBOARD_AI: 'Dashboard AI (toàn viện)',
  HUDDLE_TAP_DOAN: 'Huddle tập đoàn',
};

const inferInputUnit = async () => {
  const activeInputTab = docGiaTriDieuHuong('gbNhapLieuTab', 'LS', INPUT_TAB_OPTIONS);
  if (activeInputTab === 'LS') {
    return Promise.resolve(layDuLieu('KLS_ACTIVE_TAB_PC', 'Khoa Khám bệnh - Cấp cứu'));
  }
  if (activeInputTab === 'CLS') {
    return Promise.resolve(layDuLieu('KCLS_ACTIVE_TAB_PC', 'Chẩn đoán hình ảnh'));
  }
  return Promise.resolve(layDuLieu('KVH_ACTIVE_TAB_PC', 'An ninh'));
};

export default function GbDirectiveSidebar({ mainTab }) {
  const { width } = useWindowDimensions();
  const [currentUnit, setCurrentUnit] = useState(MAIN_TAB_UNIT_LABEL[mainTab] || 'Toàn viện');
  const [hasDirectives, setHasDirectives] = useState(false);

  useEffect(() => {
    let mounted = true;

    const resolveUnit = async () => {
      const activeDirectives = await Promise.resolve(layDuLieu(KEY_ACTIVE, []));
      if (mounted) {
        setHasDirectives(Array.isArray(activeDirectives) && activeDirectives.length > 0);
      }

      if (mainTab === 'NHAP_LIEU') {
        const nextUnit = await inferInputUnit();
        if (mounted) {
          setCurrentUnit(String(nextUnit || 'Nhập liệu giao ban'));
        }
        return;
      }

      if (mounted) {
        setCurrentUnit(MAIN_TAB_UNIT_LABEL[mainTab] || 'Toàn viện');
      }
    };

    resolveUnit();
    const timer = setInterval(resolveUnit, 2000);

    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [mainTab]);

  if (!hasDirectives) return null;

  return (
    <View style={[styles.wrapper, width >= 1180 ? styles.wrapperDesktop : styles.wrapperCompact]}>
      <View style={styles.stickyBox}>
        <BgdDirectiveBanner tenKhoaHienTai={currentUnit} variant="sidebar" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  wrapperDesktop: {
    width: 390,
    flexShrink: 0,
  },
  wrapperCompact: {
    marginBottom: 12,
  },
  stickyBox: {
    position: 'sticky',
    top: 16,
    alignSelf: 'flex-start',
    width: '100%',
  },
});