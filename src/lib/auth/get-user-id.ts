/** Hardcoded dev user until Supabase Auth (phase 5). */
export const DEV_USER_ID =
  process.env.DEV_USER_ID ?? "00000000-0000-4000-8000-000000000001";

/**
 * Returns the current user id. Phase 5 flips this to real Supabase sessions.
 * Everything else calls this helper — no auth coupling elsewhere.
 */
export async function getUserId(): Promise<string> {
  // TODO phase 5: const session = await getSession(); return session.user.id;
  return DEV_USER_ID;
}
