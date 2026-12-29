export function watchContentRevision({ subscribe, refresh, delay = 100 }: {
  subscribe: (notify: (revision: string | null) => void) => () => void;
  refresh: () => void;
  delay?: number;
}) {
  let current: string | null | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  const requestRefresh = () => {
    if (stopped) return;
    clearTimeout(timer);
    timer = setTimeout(() => { if (!stopped) refresh(); }, delay);
  };
  const unsubscribe = subscribe((revision) => {
    if (stopped || revision === current) return;
    const initialMissing = current === undefined && revision === null;
    current = revision;
    if (!initialMissing) requestRefresh();
  });
  return { requestRefresh, stop: () => { stopped = true; clearTimeout(timer); unsubscribe(); } };
}
