// Proxy (edge) helper: mirrors the request's geo country and Sec-GPC header
// into a session cookie so statically rendered pages can apply regional
// consent rules on the client. Written only when the value changes.

import type { NextRequest, NextResponse } from 'next/server';
import {
  decodePrivacySignals,
  encodePrivacySignals,
  signalsFromRequest,
} from '../model/region';
import { PRIVACY_SIGNALS_COOKIE_NAME } from '../model/types';

export function applyPrivacySignals(
  req: NextRequest,
  res: NextResponse,
): NextResponse {
  const stored = req.cookies.get(PRIVACY_SIGNALS_COOKIE_NAME)?.value;
  const next = encodePrivacySignals(
    signalsFromRequest(req.headers, decodePrivacySignals(stored)),
  );
  if (next === (stored ? safeDecode(stored) : '')) return res;
  if (!next) {
    res.cookies.delete(PRIVACY_SIGNALS_COOKIE_NAME);
    return res;
  }
  res.cookies.set(PRIVACY_SIGNALS_COOKIE_NAME, next, {
    path: '/',
    sameSite: 'lax',
    secure: req.nextUrl.protocol === 'https:',
    // Session cookie: no maxAge.
  });
  return res;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
