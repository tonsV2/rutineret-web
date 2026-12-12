import React, { useEffect, useRef } from 'react';
import { useAndroidRelease } from '../../hooks/useAndroidRelease';
import { apkUrl, megabytes, reservedBottomSpace } from '../../utils/androidApp';

// Pads the bottom of the body by the banner's height, but only while the page is taller than the screen (see reservedBottomSpace).
// The body's content box excludes its padding, so observing it does not react to the padding set here.
const useReservedBottomSpace = (banner: React.RefObject<HTMLDivElement | null>, shown: boolean) => {
  useEffect(() => {
    const element = banner.current;
    if (!shown || !element) return;

    // min-h-screen pages are exactly 100vh tall when they fit, and on mobile 100vh is taller than innerHeight while the URL bar shows
    const viewport = document.createElement('div');
    viewport.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100vh;visibility:hidden;pointer-events:none';
    document.body.appendChild(viewport);

    const update = () => {
      const contentHeight = document.body.getBoundingClientRect().height - (parseFloat(document.body.style.paddingBottom) || 0);
      const space = reservedBottomSpace(contentHeight, viewport.getBoundingClientRect().height, element.getBoundingClientRect().height);
      document.body.style.paddingBottom = space ? `${space}px` : '';
    };

    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    observer.observe(element);
    window.addEventListener('resize', update);
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
      viewport.remove();
      document.body.style.paddingBottom = '';
    };
  }, [banner, shown]);
};

// A fixed bar at the bottom takes no room in the page, so the full-height pages keep their size and centring
const AndroidAppBanner: React.FC = () => {
  const { release, dismiss } = useAndroidRelease();
  const banner = useRef<HTMLDivElement>(null);
  useReservedBottomSpace(banner, release !== null);

  if (!release) return null;

  return (
    <div
      ref={banner}
      className="fixed inset-x-0 bottom-0 z-50 bg-blue-50 border-t border-blue-100 shadow-[0_-2px_6px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]"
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
