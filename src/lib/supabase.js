import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// True only once you've filled in your .env file.
export const isConfigured = Boolean(url && anonKey);

// Placeholders keep the landing page working before .env is set up.
export const supabase = createClient(
  url || "http://localhost:54321",
  anonKey || "missing-key",
);

// Gives every visitor a silent, no-signup identity (an anonymous Supabase user).
// It's remembered in the browser, so returning visitors keep the same identity.
// The promise is shared so it only ever signs in once, even if called twice.
let sessionPromise = null;

export function ensureSession() {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      if (!isConfigured) {
        throw new Error("Supabase is not configured. Fill in your .env file.");
      }

      const { data } = await supabase.auth.getSession();
      if (data.session) return data.session;

      const { data: created, error } = await supabase.auth.signInAnonymously();
      if (error) throw error;
      return created.session;
    })();

    // If it failed, allow a retry next time.
    sessionPromise.catch(() => {
      sessionPromise = null;
    });
  }

  return sessionPromise;
}
