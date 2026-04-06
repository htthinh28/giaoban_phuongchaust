import { db } from './cau-hinh-firebase';
import { addDoc, collection, doc, getDocs, setDoc, writeBatch } from 'firebase/firestore';

// Lay danh sach du lieu tu Firestore.
export const layDanhMuc = async (tenBoSuuTap) => {
  try {
    const querySnapshot = await getDocs(collection(db, tenBoSuuTap));
    return querySnapshot.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));
  } catch (error) {
    console.error('Loi khi lay danh muc:', error);
    return [];
  }
};

// Them moi hoac cap nhat du lieu theo che do upsert.
export const luuDuLieu = async (tenBoSuuTap, duLieu, id = null) => {
  try {
    if (id) {
      const docRef = doc(db, tenBoSuuTap, id);
      await setDoc(docRef, duLieu, { merge: true });
      return id;
    }

    const docRef = await addDoc(collection(db, tenBoSuuTap), duLieu);
    return docRef.id;
  } catch (error) {
    console.error('Loi khi luu du lieu:', error);
    throw error;
  }
};

// Xoa hang loat bang writeBatch de giu tinh nhat quan du lieu.
export const xoaHangLoat = async (tenBoSuuTap, danhSachIds) => {
  try {
    const batch = writeBatch(db);
    danhSachIds.forEach((id) => {
      const docRef = doc(db, tenBoSuuTap, id);
      batch.delete(docRef);
    });
    await batch.commit();
    return true;
  } catch (error) {
    console.error('Loi khi xoa hang loat:', error);
    throw error;
  }
};




