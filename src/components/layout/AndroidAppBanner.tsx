import React, { useEffect, useRef } from 'react';
import { useAndroidRelease } from '../../hooks/useAndroidRelease';
import { apkUrl, BANNER_HEIGHT_VARIABLE, bannerHeightValue, megabytes } from '../../utils/androidApp';

// Publishes the banner's height for index.css, which reserves that room below the page; removed again when the banner goes away
const usePublishedHeight = (banner: React.RefObject<HTMLDivElement | null>, shown: boolean) => {
  useEffect(() => {
    const element = banner.current;
    if (!shown || !element) return;

    const root = document.documentElement;
    const publish = () => root.style.setProperty(BANNER_HEIGHT_VARIABLE, bannerHeightValue(element.getBoundingClientRect().height));
    const observer = new ResizeObserver(publish);
    observer.observe(element);
    publish();

    return () => {
      observer.disconnect();
      root.style.removeProperty(BANNER_HEIGHT_VARIABLE);
    };
  }, [banner, shown]);
};

// A fixed bar at the bottom of every page; the page makes room for it through --android-banner-h rather than through the layout flow
const AndroidAppBanner: React.FC = () => {
  const { release, dismiss } = useAndroidRelease();
  const banner = useRef<HTMLDivElement>(null);
  usePublishedHeight(banner, release !== null);

  if (!release) return null;

  return (
    <div
      ref={banner}
      className="fixed inset-x-0 bottom-0 z-50 bg-blue-50 border-t border-blue-100 shadow-[0_-2px_6px_rgba(0,0,0,0.06)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3 text-sm text-gray-700">
        <p className="min-w-0 break-words">
          Get the Rutineret app for Android, version {release.version_name} ({megabytes(release.size)} MB){' '}
          <a
            href={apkUrl(release.version_code)}
            className="font-medium text-blue-600 hover:text-blue-700 underline"
          >
            Download
          </a>
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss"
          title="Dismiss"
          className="shrink-0 rounded-md px-2 py-1 text-lg leading-none text-gray-500 hover:text-gray-900 hover:bg-blue-100 transition-colors"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default AndroidAppBanner;
