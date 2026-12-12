// Central Google AdSense configuration for Photo Card BD
// Users can either edit this file directly before deploying OR configure live via the in-app "অ্যাড সেটিংস" modal.

const STORAGE_KEY = 'photocardbd_adsense_config_v1';

export const DEFAULT_ADSENSE_CONFIG = {
  enabled: true,
  publisherId: '', // e.g., 'ca-pub-1234567890123456'
  showPreviewPlaceholders: true,
  showAnchorAd: true,
  slots: {
    topLeaderboard: '1000000001',
    midLeaderboard: '1000000002',
    inFeed: '1000000003',
    editorSidebar: '1000000004',
    preDownload: '1000000005',
    bottomAnchor: '1000000006',
  },
};

export function loadAdsenseConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ADSENSE_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_ADSENSE_CONFIG,
      ...parsed,
      slots: { ...DEFAULT_ADSENSE_CONFIG.slots, ...(parsed.slots || {}) },
    };
  } catch {
    return DEFAULT_ADSENSE_CONFIG;
  }
}

export function saveAdsenseConfig(config) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage quota errors
  }
}

export function isValidPublisherId(pubId) {
  return typeof pubId === 'string' && /^ca-pub-\d{10,20}$/.test(pubId.trim());
}

let scriptInjectedFor = null;

export function ensureAdsenseScript(publisherId) {
  if (!isValidPublisherId(publisherId)) return false;
  if (scriptInjectedFor === publisherId) return true;
  const existing = document.querySelector('script[data-photocardbd-adsense]');
  if (existing) existing.remove();

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
    publisherId.trim()
  )}`;
  script.crossOrigin = 'anonymous';
  script.setAttribute('data-photocardbd-adsense', publisherId.trim());
  document.head.appendChild(script);
  scriptInjectedFor = publisherId;
  return true;
}
