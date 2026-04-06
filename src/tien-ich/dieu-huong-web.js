import { useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

const STORAGE_KEY = 'phuong-chau.navigation.web.v1';

function laMoiTruongWeb() {
  return Platform.OS === 'web' && typeof window !== 'undefined';
}

function layHashParams() {
  if (!laMoiTruongWeb()) return new URLSearchParams();
  const rawHash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : window.location.hash;
  return new URLSearchParams(rawHash);
}

function docLocalStorage() {
  if (!laMoiTruongWeb()) return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function ghiLocalStorage(payload) {
  if (!laMoiTruongWeb()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage failures on locked-down browsers.
  }
}

function docTrangThaiDieuHuong() {
  if (!laMoiTruongWeb()) return {};
  const localState = docLocalStorage();
  const hashEntries = Object.fromEntries(layHashParams().entries());
  return { ...localState, ...hashEntries };
}

function ghiTrangThaiDieuHuong(payload) {
  if (!laMoiTruongWeb()) return;
  const nextState = Object.entries(payload || {}).reduce((acc, [key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      acc[key] = String(value);
    }
    return acc;
  }, {});

  ghiLocalStorage(nextState);

  const hashParams = new URLSearchParams();
  Object.entries(nextState).forEach(([key, value]) => {
    hashParams.set(key, value);
  });
  const nextHash = hashParams.toString();
  const nextUrl = `${window.location.pathname}${window.location.search}${nextHash ? `#${nextHash}` : ''}`;
  window.history.replaceState(null, '', nextUrl);
}

function hopLeGiaTri(value, allowedValues) {
  if (!allowedValues || allowedValues.length === 0) return true;
  return allowedValues.includes(value);
}

export function docGiaTriDieuHuong(key, defaultValue, allowedValues = []) {
  const state = docTrangThaiDieuHuong();
  const value = state[key];
  return hopLeGiaTri(value, allowedValues) ? value || defaultValue : defaultValue;
}

export function ghiGiaTriDieuHuong(key, value) {
  if (!laMoiTruongWeb()) return;
  const currentState = docTrangThaiDieuHuong();
  const nextState = { ...currentState };
  if (value === undefined || value === null || value === '') delete nextState[key];
  else nextState[key] = value;
  ghiTrangThaiDieuHuong(nextState);
}

export function usePersistentWebRouteState(key, defaultValue, allowedValues = []) {
  const allowedSignature = useMemo(() => allowedValues.join('|'), [allowedValues]);
  const [value, setValue] = useState(() => docGiaTriDieuHuong(key, defaultValue, allowedValues));

  useEffect(() => {
    const nextValue = hopLeGiaTri(value, allowedValues) ? value : defaultValue;
    if (nextValue !== value) {
      setValue(nextValue);
      return;
    }
    ghiGiaTriDieuHuong(key, nextValue);
  }, [allowedSignature, allowedValues, defaultValue, key, value]);

  return [value, setValue];
}