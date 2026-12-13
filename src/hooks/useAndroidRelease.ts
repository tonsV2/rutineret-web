import { useCallback, useEffect, useState } from 'react';
import apiService from '../services/api';
import type { LatestAppRelease } from '../types';
import { dismissRelease, isAndroidBrowser, isLatestAppRelease, isReleaseDismissed } from '../utils/androidApp';

// Android visitors are offered the newest app release until they dismiss that version; nothing is requested on other devices.
// A failed request (nothing published yet, network, server error) simply offers nothing.
export const useAndroidRelease = () => {
  const [release, setRelease] = useState<LatestAppRelease | null>(null);

  useEffect(() => {
    if (!isAndroidBrowser(navigator.userAgent)) return;

    let cancelled = false;
    apiService
      .getLatestAndroidRelease()
      .then(response => {
        if (cancelled) return;
        const data: unknown = response.data;
        if (!isLatestAppRelease(data)) {
          console.warn('The Android app release check did not answer with a release');
          return;
        }
        if (!isReleaseDismissed(data.version_code)) {
          setRelease(data);
        }
      })
      .catch(error => {
        if (!cancelled) console.warn('Could not check for the Android app release:', error);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const dismiss = useCallback(() => {
    if (!release) return;
    dismissRelease(release.version_code);
    setRelease(null);
  }, [release]);

  return { release, dismiss };
};
