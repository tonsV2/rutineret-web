import { API_URL, safeLocalStorage } from './constants';
import type { LatestAppRelease } from '../types';

// Any in-app browser or WebView marks its user agent with "; wv)"; only a real browser should offer the APK
export const isAndroidBrowser = (userAgent: string): boolean => /android/i.test(userAgent) && !/; wv\)/.test(userAgent);

// A plain link is enough: the endpoint is public and answers with Content-Disposition: attachment
export const apkUrl = (versionCode: number, apiUrl: string = API_URL): string =>
  `${apiUrl.replace(/\/+$/, '')}/app/android/releases/${versionCode}/apk/`;

export const megabytes = (bytes: number): number => Math.max(1, Math.round(bytes / 1_000_000));

const isCount = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0;

// A misrouted request can answer 200 with an HTML page (an SPA fallback, a proxy error page), so the body is checked before it is shown
export const isLatestAppRelease = (data: unknown): data is LatestAppRelease => {
  if (typeof data !== 'object' || data === null) return false;
  const release = data as Record<string, unknown>;
  return isCount(release.version_code) && isCount(release.size) && typeof release.version_name === 'string';
};

export type DismissalStorage = Pick<typeof safeLocalStorage, 'get' | 'set'>;

// The banner is dismissed per release, so a newer version code brings it back
const DISMISSED_KEY = 'android-app-dismissed';

const dismissedVersionCode = (storage: DismissalStorage): number | null => {
  const stored = storage.get(DISMISSED_KEY);
  const value = stored === null ? NaN : Number(stored);
  return Number.isFinite(value) ? value : null;
};

export const isReleaseDismissed = (versionCode: number, storage: DismissalStorage = safeLocalStorage): boolean => {
  const dismissed = dismissedVersionCode(storage);
  return dismissed !== null && dismissed >= versionCode;
};

// Only ever raises the stored version code, so a tab still showing an older release cannot bring back a newer one dismissed elsewhere
export const dismissRelease = (versionCode: number, storage: DismissalStorage = safeLocalStorage): void => {
  const dismissed = dismissedVersionCode(storage);
  storage.set(DISMISSED_KEY, String(dismissed === null ? versionCode : Math.max(dismissed, versionCode)));
};

// The fixed banner overlays the page; room is reserved under it only when the page scrolls anyway, so a full-height page that fits the
// screen does not start scrolling, while the last controls of a longer page can still be scrolled clear of the banner
export const reservedBottomSpace = (contentHeight: number, viewportHeight: number, bannerHeight: number): number =>
  contentHeight > viewportHeight + 1 ? bannerHeight : 0;
