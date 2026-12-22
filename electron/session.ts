// Clerk session tokens last about a minute, so the main process never keeps
// one for long: before every Supabase request it asks the page for a fresh one.
// The page answers null once the user signs out, which ends background sending.
export function makeTokenSource(ask: () => Promise<unknown>) {
  let last: string | null = null;
  // Bumped by every set(). A page answer that started before a set() (say, a
  // lookup in flight when the user signs out) is dropped, so it can't restore
  // the old user's token.
  let generation = 0;
  return {
    set(token: string | null) {
      generation++;
      last = token || null;
    },
    async get(): Promise<string | null> {
      const started = generation;
      try {
        const t = await ask();
        if (started === generation) last = typeof t === "string" && t ? t : null;
      } catch {
        // Page reloading or window gone: keep the last token. If it has expired,
        // RLS refuses the request, so this fails closed.
      }
      return last;
    },
  };
}

// Runs fn at most once at a time: a call made while a run is in progress gets
// that run's promise instead of starting a second one. The queue check uses
// this so the 60s timer and a manual check can't send the same message twice.
export function singleFlight(fn: () => Promise<void>): () => Promise<void> {
  let inFlight: Promise<void> | null = null;
  return () => {
    if (!inFlight) inFlight = fn().finally(() => { inFlight = null; });
    return inFlight;
  };
}
