import { doc, getDoc, setDoc } from 'firebase/firestore';

import { db } from '../../../api/cau-hinh-firebase';
import { layDuLieu, luuDuLieu } from '../gb_components/gb_shared/TienIchLuuTru';

export const KEY_ACTIVE = 'CHỈ_ĐẠO_ĐANG_CHẠY';
export const KEY_ARCHIVE = 'KHO_LƯU_TRỮ_CHỈ_ĐẠO';
const COLLECTION = 'giao_ban_chi_dao';
const DOC_ID = 'global';

const normalizeList = (value) => (Array.isArray(value) ? value : []);

export const taiChiDao = async () => {
  try {
    if (db) {
      const snap = await getDoc(doc(db, COLLECTION, DOC_ID));
      if (snap.exists()) {
        const data = snap.data();
        const active = normalizeList(data.active);
        const archived = normalizeList(data.archived);
        await luuDuLieu(KEY_ACTIVE, active);
        await luuDuLieu(KEY_ARCHIVE, archived);
        return { active, archived, source: 'cloud' };
      }
    }
  } catch (error) {
    console.warn('[ChiDao] Không tải được từ Firestore, dùng bộ nhớ cục bộ:', error?.message);
  }

  const active = normalizeList(await Promise.resolve(layDuLieu(KEY_ACTIVE, [])));
  const archived = normalizeList(await Promise.resolve(layDuLieu(KEY_ARCHIVE, [])));
  return { active, archived, source: 'local' };
};

export const luuChiDao = async (active, archived) => {
  const activeList = normalizeList(active);
  const archivedList = normalizeList(archived);

  await luuDuLieu(KEY_ACTIVE, activeList);
  await luuDuLieu(KEY_ARCHIVE, archivedList);

  if (!db) return { success: true, synced: false };

  try {
    await setDoc(
      doc(db, COLLECTION, DOC_ID),
      {
        active: activeList,
        archived: archivedList,
        updatedAt: new Date().toISOString(),
      },
      { merge: true },
    );
    return { success: true, synced: true };
  } catch (error) {
    console.warn('[ChiDao] Lưu cục bộ thành công nhưng chưa đồng bộ cloud:', error?.message);
    return { success: true, synced: false };
  }
};
