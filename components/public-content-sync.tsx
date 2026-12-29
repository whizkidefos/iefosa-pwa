'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { onSnapshot } from 'firebase/firestore';
import { hasFirebaseConfiguration } from '@/lib/firebase/client';
import { publicContentRevisionRef } from '@/lib/firebase/content-revision';
import { watchContentRevision } from '@/lib/content-sync';

export function PublicContentSync() {
  const pathname = usePathname();
  const router = useRouter();
  const [unavailable, setUnavailable] = useState(false);
  const relevant = pathname === '/' || /^\/(blog|projects)(\/|$)/.test(pathname);
  useEffect(() => {
    if (!relevant || !hasFirebaseConfiguration) return;
    const watcher = watchContentRevision({
      subscribe: (notify) => onSnapshot(publicContentRevisionRef, (snapshot) => {
        setUnavailable(false);
        notify(snapshot.exists() ? String(snapshot.get('revision')) : null);
      }, () => setUnavailable(true)),
      refresh: () => router.refresh(),
    });
    const onVisible = () => { if (document.visibilityState === 'visible') watcher.requestRefresh(); };
    window.addEventListener('focus', watcher.requestRefresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      watcher.stop();
      window.removeEventListener('focus', watcher.requestRefresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [pathname, relevant, router]);
  if (!relevant || !unavailable) return null;
  return <div role="status" className="fixed bottom-4 left-4 z-40 rounded-lg border bg-background p-3 text-sm shadow-lg">Live updates unavailable. <button type="button" className="underline" onClick={() => router.refresh()}>Refresh content</button></div>;
}
