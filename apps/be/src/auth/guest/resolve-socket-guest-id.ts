import type { ConfigService } from '@nestjs/config';
import { verifyGuestSignature } from './guest-id.util';

interface HandshakeLike {
  auth?: Record<string, unknown>;
  query?: Record<string, unknown>;
}

/**
 * Decides which identity an unauthenticated socket gets. The guest id and its
 * server signature come from the handshake. With ANONYMOUS_ID_ENFORCE=true an
 * unsigned or forged id is ignored and the socket gets a per-connection id.
 */
export function resolveSocketGuestId(
  handshake: HandshakeLike | undefined,
  socketId: string,
  config: ConfigService,
): string {
  const a = handshake?.auth?.anonId;
  const q = handshake?.query?.anonId;
  const anonId = typeof a === 'string' ? a : typeof q === 'string' ? q : '';
  const fallback = `guest_${socketId}`;
  if (!anonId) return fallback;

  const secret = config.get<string>('ANONYMOUS_ID_SECRET') ?? '';
  const enforce =
    secret.length > 0 && config.get<string>('ANONYMOUS_ID_ENFORCE') === 'true';
  if (!enforce) return anonId;

  const sig = handshake?.auth?.anonSig;
  const ok = verifyGuestSignature(
    anonId,
    typeof sig === 'string' ? sig.toLowerCase() : '',
    secret,
  );
  return ok ? anonId : fallback;
}
