import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

import { daCauHinhFirebase, layCauHinhFirebase } from '../cau-hinh/bien-moi-truong';

const firebaseConfig = layCauHinhFirebase();

let app;
let db;

if (!daCauHinhFirebase()) {
  console.warn('[Firebase] Chưa cấu hình đủ — Firestore sẽ không khả dụng.');
  db = null;
} else {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  } catch (error) {
    console.warn('[Firebase] Lỗi khởi tạo:', error.message);
    db = null;
  }
}

export { db };
export default app;
