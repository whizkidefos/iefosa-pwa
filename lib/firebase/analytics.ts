'use client';

import { initializeAnalytics, isSupported, logEvent, Analytics } from 'firebase/analytics';
import { firebaseApp, hasFirebaseConfiguration } from './client';

let analyticsPromise: Promise<Analytics | null> | null = null;

export function getAnalyticsInstance(): Promise<Analytics | null> {
  if (typeof window === 'undefined' || process.env.NEXT_PUBLIC_ENABLE_ANALYTICS !== 'true' || !hasFirebaseConfiguration || !process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID) return Promise.resolve(null);
  if (!analyticsPromise) {
    analyticsPromise = isSupported()
      .then((ok) => (ok ? initializeAnalytics(firebaseApp, { config: { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false } }) : null))
      .catch(() => null);
  }
  return analyticsPromise;
}

export async function trackPageView(path: string) {
  const analytics = await getAnalyticsInstance();
  if (analytics) {
    logEvent(analytics, 'page_view', {
      page_path: path,
      page_title: document.title,
      page_location: `${window.location.origin}${path}`,
    });
  }
}
