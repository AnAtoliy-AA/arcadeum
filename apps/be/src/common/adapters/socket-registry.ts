import type { Logger } from '@nestjs/common';

/** Subset of a Socket.IO socket (local or remote) the registry relies on. */
export interface SessionSocket {
  data?: unknown;
  handshake?: { auth?: Record<string, unknown> };
  emit(event: string, ...args: unknown[]): unknown;
  disconnect(close?: boolean): unknown;
}

/** Subset of a Socket.IO namespace (or the root server). */
export interface SessionNamespace {
  fetchSockets(): Promise<SessionSocket[]>;
}

/** Reads the `sub` claim of a JWT without verifying it (routing only). */
export function unverifiedSubject(token: unknown): string | null {
  if (typeof token !== 'string') return null;
  const part = token.split('.')[1];
  if (!part) return null;
  try {
    const json = Buffer.from(part, 'base64url').toString('utf8');
    const sub = (JSON.parse(json) as { sub?: unknown }).sub;
    return typeof sub === 'string' && sub ? sub : null;
  } catch {
    return null;
  }
}

/** The account a socket belongs to, from gateway auth data or its token. */
export function socketUserId(socket: SessionSocket): string | null {
  const data = socket.data as { userId?: unknown } | undefined;
  if (typeof data?.userId === 'string' && data.userId) return data.userId;
  return unverifiedSubject(socket.handshake?.auth?.token);
}

export const SESSION_REVOKED_EVENT = 'session:revoked';

/**
 * Tracks every Socket.IO namespace the gateways create so a ban can end all
 * of a user's live connections at once. With the Redis adapter fetchSockets()
 * spans every backend instance.
 */
export class SocketNamespaceRegistry {
  private readonly namespaces = new Set<SessionNamespace>();

  register(namespace: SessionNamespace): void {
    this.namespaces.add(namespace);
  }

  clear(): void {
    this.namespaces.clear();
  }

  /** Disconnects every socket of the user; returns how many were closed. */
  async disconnectUser(userId: string, logger?: Logger): Promise<number> {
    let closed = 0;
    for (const namespace of this.namespaces) {
      try {
        const sockets = await namespace.fetchSockets();
        for (const socket of sockets) {
          if (socketUserId(socket) !== userId) continue;
          socket.emit(SESSION_REVOKED_EVENT, { reason: 'account_blocked' });
          socket.disconnect(true);
          closed += 1;
        }
      } catch (err) {
        logger?.warn(`Socket sweep failed for a namespace: ${String(err)}`);
      }
    }
    return closed;
  }
}

export const socketRegistry = new SocketNamespaceRegistry();
