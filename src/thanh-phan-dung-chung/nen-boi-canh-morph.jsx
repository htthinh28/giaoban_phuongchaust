import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';

import { MAU_SAC } from '../cau-hinh/hang-so-he-thong';
import { NEN_BOI_CANH } from '../cau-hinh/giao-dien-morphism';

const gradientWeb =
  Platform.OS === 'web'
    ? {
        backgroundImage: `radial-gradient(1200px 800px at 10% 0%, ${NEN_BOI_CANH.nen2} 0%, transparent 55%),
      radial-gradient(900px 700px at 90% 20%, ${NEN_BOI_CANH.nen3} 0%, transparent 50%),
      linear-gradient(165deg, ${NEN_BOI_CANH.nen1} 0%, #e0e7ff 45%, ${NEN_BOI_CANH.nen2} 100%)`,
      }
    : null;

/**
 * Nền mesh + gradient nhẹ cho toàn app (Glassmorphism / morphism nền).
 */
export default function NenBoiCanhMorph({ children }) {
  return (
    <View style={styles.shell}>
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFillObject, { backgroundColor: NEN_BOI_CANH.nen1 }, gradientWeb]}
      />
      <View style={styles.blobPink} pointerEvents="none" />
      <View style={styles.blobSky} pointerEvents="none" />
      <View style={styles.blobMint} pointerEvents="none" />
      <View style={styles.blobRose} pointerEvents="none" />
      <View style={styles.foreground}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    position: 'relative',
    backgroundColor: NEN_BOI_CANH.nen1,
  },
  blobPink: {
    position: 'absolute',
    top: '-12%',
    right: '-8%',
    width: 320,
    height: 320,
    borderRadius: 999,
    backgroundColor: `${MAU_SAC.chinh}18`,
  },
  blobSky: {
    position: 'absolute',
    top: '28%',
    left: '-15%',
    width: 280,
    height: 280,
    borderRadius: 999,
    backgroundColor: 'rgba(14, 165, 233, 0.12)',
  },
  blobMint: {
    position: 'absolute',
    bottom: '-5%',
    right: '12%',
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: 'rgba(45, 212, 191, 0.1)',
  },
  blobRose: {
    position: 'absolute',
    bottom: '18%',
    left: '-6%',
    width: 200,
    height: 200,
    borderRadius: 999,
    backgroundColor: 'rgba(244, 114, 182, 0.14)',
  },
  foreground: {
    flex: 1,
    zIndex: 2,
  },
});
