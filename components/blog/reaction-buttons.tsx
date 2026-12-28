"use client";

import { useEffect, useState } from 'react';
import { Heart, Bookmark, Share2, Eye } from 'lucide-react';
import { signInAnonymously } from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { Button } from '@/components/ui/button';
import { auth, functions, hasFirebaseConfiguration } from '@/lib/firebase/client';
import { toast } from 'sonner';

type Summary = { likes: number; bookmarks: number; views: number; shares: number; liked: boolean; bookmarked: boolean };
type Reaction = { postId: string; action: 'view' | 'like' | 'bookmark' | 'share'; active?: boolean };
let visitorSession: Promise<unknown> | null = null;

async function react(data: Reaction) {
  await auth.authStateReady();
  if (!auth.currentUser) {
    visitorSession ||= signInAnonymously(auth).catch((error) => { visitorSession = null; throw error; });
    await visitorSession;
  }
  const result = await httpsCallable<Reaction, Summary>(functions, 'recordReaction')(data);
  return result.data;
}

export function ReactionButtons({ postId }: { postId: string }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [pending, setPending] = useState(false);
  const [unavailable, setUnavailable] = useState(!hasFirebaseConfiguration);

  useEffect(() => {
    if (!hasFirebaseConfiguration) return;
    let active = true;
    react({ postId, action: 'view' }).then((value) => { if (active) setSummary(value); }).catch(() => { if (active) setUnavailable(true); });
    return () => { active = false; };
  }, [postId]);

  const update = async (action: 'like' | 'bookmark' | 'share') => {
    if (!summary || pending) return;
    setPending(true);
    try {
      if (action === 'share') {
        if (navigator.share) await navigator.share({ title: document.title, url: window.location.href });
        else { await navigator.clipboard.writeText(window.location.href); toast.success('Link copied'); }
      }
      setSummary(await react({ postId, action, ...(action === 'like' ? { active: !summary.liked } : action === 'bookmark' ? { active: !summary.bookmarked } : {}) }));
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) toast.error('Unable to update reaction. Please try again.');
    } finally {
      setPending(false);
    }
  };

  if (unavailable) return <p className="text-xs text-muted-foreground">Reactions are temporarily unavailable. You can still share this article below.</p>;
  if (!summary) return <p role="status" className="text-xs text-muted-foreground">Loading reactions…</p>;
  return <div className="flex flex-wrap items-center gap-4">
    <Button variant="ghost" size="sm" disabled={pending} aria-label="Like article" aria-pressed={summary.liked} onClick={() => void update('like')}><Heart className={`w-4 h-4 mr-2 ${summary.liked ? 'fill-current text-red-500' : ''}`} />{summary.likes}</Button>
    <Button variant="ghost" size="sm" disabled={pending} aria-label="Bookmark article" aria-pressed={summary.bookmarked} onClick={() => void update('bookmark')}><Bookmark className={`w-4 h-4 mr-2 ${summary.bookmarked ? 'fill-current text-blue-500' : ''}`} />{summary.bookmarks}</Button>
    <Button variant="ghost" size="sm" disabled={pending} aria-label="Share article" onClick={() => void update('share')}><Share2 className="w-4 h-4 mr-2" />{summary.shares}</Button>
    <span className="flex items-center gap-1 text-sm text-muted-foreground" title="Unique signed-in visitors"><Eye className="w-4 h-4" />{summary.views} views</span>
  </div>;
}
