import { describe, expect, it } from 'vitest';
import { API_URL } from './constants';
import { apkUrl, dismissRelease, isAndroidBrowser, isReleaseDismissed, megabytes } from './androidApp';
import type { DismissalStorage } from './androidApp';

const memoryStorage = (): DismissalStorage => {
  const items = new Map<string, string>();
  return {
    get: key => items.get(key) ?? null,
    set: (key, value) => void items.set(key, value),
  };
};

describe('isAndroidBrowser', () => {
  it('recognises an Android browser', () => {
    expect(isAndroidBrowser('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36')).toBe(true);
  });

  it('leaves an Android WebView alone', () => {
    expect(isAndroidBrowser('Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/128.0.0.0 Mobile Safari/537.36')).toBe(false);
  });

  it('leaves iPhone and desktop alone', () => {
    expect(isAndroidBrowser('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')).toBe(false);
    expect(isAndroidBrowser('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36')).toBe(false);
  });
});

describe('apkUrl', () => {
  it('points at the immutable download of that version code under the API root', () => {
    expect(API_URL).toBe('https://api.example.test/api');
    expect(apkUrl(42)).toBe('https://api.example.test/api/app/android/releases/42/apk/');
  });
});

describe('megabytes', () => {
  it('rounds to whole megabytes and never shows zero', () => {
    expect(megabytes(48_213_577)).toBe(48);
    expect(megabytes(45_600_000)).toBe(46);
    expect(megabytes(120_000)).toBe(1);
    expect(megabytes(0)).toBe(1);
  });
});

describe('dismissal', () => {
  it('is remembered per release, so a newer one is offered again', () => {
    const storage = memoryStorage();
    expect(isReleaseDismissed(7, storage)).toBe(false);
    dismissRelease(7, storage);
    expect(isReleaseDismissed(7, storage)).toBe(true);
    expect(isReleaseDismissed(8, storage)).toBe(false);
  });
});
