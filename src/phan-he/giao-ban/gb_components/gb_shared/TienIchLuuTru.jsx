/**
 * FILE: TienIchLuuTru.jsx
 * SỬA LỖI #4: Phiên bản cũ chỉ hỗ trợ web (localStorage).
 * Mobile (iOS/Android) luôn trả về defaultValue → mất toàn bộ dữ liệu giao ban.
 *
 * GIẢI PHÁP:
 * - Web:    Dùng localStorage (đồng bộ, nhanh)
 * - Mobile: Dùng @react-native-async-storage/async-storage (bất đồng bộ)
 *
 * LƯU Ý: Trên mobile, luuDuLieu/layDuLieu trả về Promise.
 * Nơi gọi cần dùng await hoặc .then() khi chạy trên mobile.
 * Trên web, hai hàm vẫn đồng bộ như cũ — không breaking change.
 *
 * CÀI ĐẶT (nếu chưa có):
 *   npx expo install @react-native-async-storage/async-storage
 */

import { Platform } from 'react-native';
import { useEffect, useState } from 'react';

// Prefix chuẩn để tránh xung đột key với các app khác
const PREFIX = 'PC_VHANH_';

// ─── WEB: localStorage (đồng bộ) ───────────────────────────────────────────

const _webSave = (key, data) => {
  try {
    localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('[TienIchLuuTru] localStorage lỗi:', e);
    return false;
  }
};

const _webLoad = (key, defaultValue) => {
  try {
    const saved = localStorage.getItem(`${PREFIX}${key}`);
    return saved !== null ? JSON.parse(saved) : defaultValue;
  } catch (e) {
    console.error('[TienIchLuuTru] localStorage parse lỗi:', e);
    return defaultValue;
  }
};

const _webRemove = (key) => {
  try {
    localStorage.removeItem(`${PREFIX}${key}`);
    return true;
  } catch (_error) {
  }
};

// ─── MOBILE: AsyncStorage (bất đồng bộ) ────────────────────────────────────

let AsyncStorage = null;

const _getAsyncStorage = async () => {
  if (!AsyncStorage) {
    try {
      const module = await import('@react-native-async-storage/async-storage');
      AsyncStorage = module.default;
    } catch (e) {
      console.error('[TienIchLuuTru] AsyncStorage chưa được cài đặt.\nChạy: npx expo install @react-native-async-storage/async-storage');
      throw e;
    }
  }
  return AsyncStorage;
};

const _mobileSave = async (key, data) => {
  try {
    const storage = await _getAsyncStorage();
    await storage.setItem(`${PREFIX}${key}`, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('[TienIchLuuTru] AsyncStorage save lỗi:', e);
    return false;
  }
};

const _mobileLoad = async (key, defaultValue) => {
  try {
    const storage = await _getAsyncStorage();
    const saved = await storage.getItem(`${PREFIX}${key}`);
    return saved !== null ? JSON.parse(saved) : defaultValue;
  } catch (e) {
    console.error('[TienIchLuuTru] AsyncStorage load lỗi:', e);
    return defaultValue;
  }
};

const _mobileRemove = async (key) => {
  try {
    const storage = await _getAsyncStorage();
    await storage.removeItem(`${PREFIX}${key}`);
    return true;
  } catch (_error) {
  }
};

// ─── API CÔNG KHAI ──────────────────────────────────────────────────────────

/**
 * Lưu dữ liệu.
 * Web:    đồng bộ, trả về boolean
 * Mobile: bất đồng bộ, trả về Promise<boolean>
 */
export const luuDuLieu = (key, data) => {
  if (Platform.OS === 'web') return _webSave(key, data);
  return _mobileSave(key, data);
};

/**
 * Lấy dữ liệu.
 * Web:    đồng bộ, trả về value
 * Mobile: bất đồng bộ, trả về Promise<value>
 */
export const layDuLieu = (key, defaultValue = null) => {
  if (Platform.OS === 'web') return _webLoad(key, defaultValue);
  return _mobileLoad(key, defaultValue);
};

/**
 * Xóa dữ liệu theo key.
 */
export const xoaDuLieu = (key) => {
  if (Platform.OS === 'web') return _webRemove(key);
  return _mobileRemove(key);
};

/**
 * Hook tiện ích: tự động xử lý async trên mobile.
 * Dùng trong component thay vì gọi layDuLieu trực tiếp ở useState.
 *
 * Ví dụ:
 *   const [data, setData] = useLuuTru('MY_KEY', []);
 *   // data tự động load từ storage khi mount
 *   // setData tự động lưu khi thay đổi
 */

export const useLuuTru = (key, defaultValue = null) => {
  const [value, setValue] = useState(defaultValue);
  const [loaded, setLoaded] = useState(Platform.OS === 'web'); // web load ngay lập tức

  useEffect(() => {
    const load = async () => {
      const saved = await layDuLieu(key, defaultValue);
      setValue(saved);
      setLoaded(true);
    };
    if (Platform.OS === 'web') {
      // Đồng bộ trên web
      setValue(layDuLieu(key, defaultValue));
    } else {
      load();
    }
  }, [defaultValue, key]);

  const setAndSave = (newValue) => {
    setValue(newValue);
    luuDuLieu(key, newValue);
  };

  return [value, setAndSave, loaded];
};
