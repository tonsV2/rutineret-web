import React from 'react';
import { useAndroidRelease } from '../../hooks/useAndroidRelease';
import { apkUrl, megabytes } from '../../utils/androidApp';

const AndroidAppBanner: React.FC = () => {
  const { release, dismiss } = useAndroidRelease();

  if (!release) return null;

  return (
    <div className="bg-blue-50 border-b border-blue-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3 text-sm text-gray-700">
        <p className="min-w-0">
          Get the Rutineret app for Android, version {release.version_name} ({megabytes(release.size)} MB){' '}
          <a
            href={apkUrl(release.version_code)}
            rel="noopener"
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
          className="shrink-0 rounded-md px-2 text-lg leading-none text-gray-500 hover:text-gray-900 hover:bg-blue-100 transition-colors"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default AndroidAppBanner;
