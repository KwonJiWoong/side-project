/* PWA: 서비스 워커 등록 · 앱 설치 안내(안드로이드 Chrome 등) */
import { track } from './analytics.js';

let deferred = null;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn(Boolean(deferred)));

export function initPwa() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => { /* 등록 실패해도 사이트는 그대로 동작 */ });
  });
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    notify();
    track('pwa_installed');
  });
}

export const canInstall = () => Boolean(deferred);
export function onInstallChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/* 설치 창 띄우기 → 결과('accepted' | 'dismissed') */
export async function promptInstall() {
  if (!deferred) return 'unavailable';
  const e = deferred;
  deferred = null;
  notify();
  e.prompt();
  const { outcome } = await e.userChoice;
  track('pwa_install_prompt', { outcome });
  return outcome;
}
