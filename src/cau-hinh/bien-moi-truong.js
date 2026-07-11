/**
 * Cấu hình môi trường dùng chung.
 * Ưu tiên: process.env (local .env / Vercel env) → giá trị mặc định production.
 * Firebase web API key là public key (giới hạn domain trên Firebase Console).
 */
const GIA_TRI_MAC_DINH = {
  EXPO_PUBLIC_FIREBASE_API_KEY: 'AIzaSyAmz6lkySlUu5rlBJdoD-cu6lvZivIT_yI',
  EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN: 'phuong-chau-van-hanh.firebaseapp.com',
  EXPO_PUBLIC_FIREBASE_PROJECT_ID: 'phuong-chau-van-hanh',
  EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET: 'phuong-chau-van-hanh.firebasestorage.app',
  EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: '706169531047',
  EXPO_PUBLIC_FIREBASE_APP_ID: '1:706169531047:web:6291aa9295285268cc0982',
  EXPO_PUBLIC_GEMINI_API_KEY: 'AIzaSyA6GmitDZ2Kuilr6HA3j0U5x_ZzMVzZOJ8',
  EXPO_PUBLIC_APP_ENV: 'production',
};

export const layBienMoiTruong = (tenBien) => {
  const tuEnv = process.env[tenBien];
  if (tuEnv !== undefined && tuEnv !== null && String(tuEnv).trim() !== '') {
    return String(tuEnv).trim();
  }
  return GIA_TRI_MAC_DINH[tenBien] || '';
};

export const layCauHinhFirebase = () => ({
  apiKey: layBienMoiTruong('EXPO_PUBLIC_FIREBASE_API_KEY'),
  authDomain: layBienMoiTruong('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN'),
  projectId: layBienMoiTruong('EXPO_PUBLIC_FIREBASE_PROJECT_ID'),
  storageBucket: layBienMoiTruong('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: layBienMoiTruong('EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'),
  appId: layBienMoiTruong('EXPO_PUBLIC_FIREBASE_APP_ID'),
});

export const layGeminiApiKey = () => layBienMoiTruong('EXPO_PUBLIC_GEMINI_API_KEY');

export const daCauHinhFirebase = () => {
  const cfg = layCauHinhFirebase();
  return Boolean(cfg.apiKey && cfg.projectId && cfg.appId);
};

export const daCauHinhGemini = () => Boolean(layGeminiApiKey());
