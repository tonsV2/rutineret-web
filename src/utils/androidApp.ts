import { API_URL, safeLocalStorage } from './constants';

// Any in-app browser or WebView marks its user agent with "; wv)"; only a real browser should offer the APK
export const isAndroidBrowser = (userAgent: string): boolean => /android/i.test(userAgent) && !/; wv\)/.test(userAgent);

// A plain link is enough: the endpoint is public and answers with Content-Disposition: attachment
export const apkUrl = (versionCode: number): string => `${API_URL}/app/android/releases/${versionCode}/apk/`;

export const megabytes = (bytes: number): number => Math.max(1, Math.round(bytes / 1_000_000));

export type DismissalStorage = Pick<typeof safeLocalStorage, 'get' | 'set'>;

// The banner is dismissed per release, so a newer version code brings it back
const DISMISSED_KEY = 'android-app-dismissed';

export const isReleaseDismissed = (versionCode: number, storage: DismissalStorage = safeLocalStorage): boolean =>
  storage.get(DISMISSED_KEY) === String(versionCode);

export const dismissRelease = (versionCode: number, storage: DismissalStorage = safeLocalStorage): void =>
  storage.set(DISMISSED_KEY, String(versionCode));
