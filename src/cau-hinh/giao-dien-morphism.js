import { Platform } from 'react-native';

import { MAU_SAC } from './hang-so-he-thong';

/** Nền tổng thể (lớp dưới mesh) */
export const NEN_BOI_CANH = {
  nen1: '#eef2ff',
  nen2: '#fdf2f8',
  nen3: '#f0f9ff',
};

const blurWeb = (px) => ({
  backdropFilter: `blur(${px}px)`,
  WebkitBackdropFilter: `blur(${px}px)`,
});

/** Glass: panel mờ, viền sáng — web có blur; native dùng nền bán trong suốt */
export const kinhTheNhe = (opacity = 0.5) =>
  Platform.select({
    web: {
      backgroundColor: `rgba(255, 255, 255, ${opacity})`,
      ...blurWeb(20),
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.72)',
      boxShadow: '0 8px 32px rgba(31, 38, 135, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
    },
    default: {
      backgroundColor: `rgba(255, 255, 255, ${Math.min(0.96, opacity + 0.42)})`,
      borderWidth: 1,
      borderColor: 'rgba(226, 232, 240, 0.95)',
    },
  });

export const kinhThanhBen = () =>
  Platform.select({
    web: {
      backgroundColor: 'rgba(255, 255, 255, 0.42)',
      ...blurWeb(24),
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.78)',
      boxShadow:
        '8px 8px 20px rgba(163, 177, 198, 0.22), -6px -6px 18px rgba(255, 255, 255, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
    },
    default: {
      backgroundColor: 'rgba(255, 255, 255, 0.92)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.6)',
      shadowColor: '#64748b',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 24,
      elevation: 6,
    },
  });

export const kinhThanhDuoi = () =>
  Platform.select({
    web: {
      backgroundColor: 'rgba(255, 255, 255, 0.52)',
      ...blurWeb(22),
      borderTopWidth: 1,
      borderTopColor: 'rgba(255, 255, 255, 0.85)',
      boxShadow: '0 -10px 40px rgba(15, 23, 42, 0.06)',
    },
    default: {
      backgroundColor: 'rgba(255, 255, 255, 0.94)',
      borderTopWidth: 1,
      borderTopColor: 'rgba(226, 232, 240, 0.9)',
      shadowColor: '#0f172a',
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
      elevation: 12,
    },
  });

export const kinhTabNgang = () =>
  Platform.select({
    web: {
      backgroundColor: 'rgba(255, 255, 255, 0.48)',
      ...blurWeb(16),
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(255, 255, 255, 0.7)',
      boxShadow: 'inset 0 -1px 0 rgba(255, 255, 255, 0.5)',
    },
    default: {
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(226, 232, 240, 0.85)',
    },
  });

/** Nút / item neo-morphism nhẹ (chưa chọn) */
export const morphNutLom = () =>
  Platform.select({
    web: {
      backgroundColor: 'rgba(248, 250, 252, 0.85)',
      boxShadow: '4px 4px 10px rgba(163, 177, 198, 0.28), -4px -4px 10px rgba(255, 255, 255, 0.95)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.55)',
    },
    default: {
      backgroundColor: 'rgba(248, 250, 252, 0.98)',
      borderWidth: 1,
      borderColor: '#e2e8f0',
      shadowColor: '#64748b',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
      elevation: 2,
    },
  });

export const morphNutChon = () => ({
  backgroundColor: MAU_SAC.chinh,
  ...Platform.select({
    web: {
      boxShadow: `0 6px 20px ${MAU_SAC.chinh}55, inset 0 1px 0 rgba(255,255,255,0.35)`,
    },
    default: {
      shadowColor: MAU_SAC.chinh,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 10,
      elevation: 5,
    },
  }),
});
