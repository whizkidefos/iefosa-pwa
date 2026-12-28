'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { trackPageView } from '@/lib/firebase/analytics';

export function AnalyticsTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname || /^\/(admin|api)(\/|$)/.test(pathname)) return;
    void trackPageView(pathname).catch(() => undefined);
  }, [pathname]);
  return null;
}
