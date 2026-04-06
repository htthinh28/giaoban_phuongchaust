/**
 * FILE: cau-hinh-firebase.js
 *
 * BƯỚC 6 — BẢO MẬT API KEY:
 * ─────────────────────────────────────────────────────────────────────────
 * TRƯỚC: API key hardcode trực tiếp trong source code
 *        → Lộ key khi push Git, ai cũng đọc được trong bundle JS
 *
 * SAU:   Đọc từ biến môi trường EXPO_PUBLIC_* trong file .env
 *        → Key không bao giờ xuất hiện trong source code
 *        → Thay đổi key không cần sửa code, chỉ sửa .env
 *
 * YÊU CẦU: File .env phải tồn tại ở root project (xem .env.example)
 *
 * NẾU BIẾN MÔI TRƯỜNG TRỐNG: App sẽ console.error rõ ràng thay vì
 * crash âm thầm với lỗi "Firebase: No Firebase App '[DEFAULT]'"
 * ─────────────────────────────────────────────────────────────────────────
 */

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// ── ĐỌC TỪ BIẾN MÔI TRƯỜNG (Expo tự inject khi build) ────────────────────────
const firebaseConfig = {
  apiKey:            process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain:        process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId:         process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket:     process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId:             process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// ── KIỂM TRA CẤU HÌNH TRƯỚC KHI KHỞI TẠO ────────────────────────────────────
// Liệt kê các key bắt buộc và báo lỗi rõ ràng nếu thiếu
const REQUIRED_KEYS = [
  'apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'
];

const missingKeys = REQUIRED_KEYS.filter(key => !firebaseConfig[key]);

if (missingKeys.length > 0) {
  console.error(
    `[Firebase] ⛔ Thiếu biến môi trường:\n` +
    missingKeys.map(k => `  - EXPO_PUBLIC_FIREBASE_${k.replace(/([A-Z])/g, '_$1').toUpperCase()}`).join('\n') +
    `\n\n👉 Hướng dẫn:\n` +
    `  1. Sao chép file mẫu: cp .env.example .env\n` +
    `  2. Điền giá trị thật từ Firebase Console vào file .env\n` +
    `  3. Khởi động lại: npx expo start --clear`
  );
}

// ── KHỞI TẠO FIREBASE ────────────────────────────────────────────────────────
let app;
let db;

try {
  app = initializeApp(firebaseConfig);
  db  = getFirestore(app);
} catch (error) {
  console.error('[Firebase] Lỗi khởi tạo:', error.message);
  // Tạo db giả để app không crash hoàn toàn khi thiếu config
  // Các thao tác Firestore sẽ fail gracefully với try/catch ở từng module
  db = null;
}

export { db };
export default app;