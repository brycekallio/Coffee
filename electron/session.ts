// Clerk session tokens last about a minute, so the main process never keeps
// one for long: before every Supabase request it asks the page for a fresh one.
// The page answers null once the user signs out, which ends background sending.
export function makeTokenSource(ask: () => Promise<unknown>) {
  let last: string | null = null;
  return {
    set(token: string | null) {
      last = token || null;
    },
    async get(): Promise<string | null> {
      try {
        const t = await ask();
        last = typeof t === "string" && t ? t : null;
      } catch {
        // Page reloading or window gone: keep the last token. If it has expired,
        // RLS refuses the request, so this fails closed.
      }
      return last;
    },
  };
}
