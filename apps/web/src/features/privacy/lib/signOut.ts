/** Ends the session (BE logout + local tokens), used for re-auth and after erasure. */
export async function signOutLocally(): Promise<void> {
  const [{ useSessionStore }, { logoutSession }] = await Promise.all([
    import('@/entities/session/store/sessionStore'),
    import('@/entities/session/api/authApi'),
  ]);
  await logoutSession().catch(() => undefined);
  useSessionStore.getState().clearTokens();
}
