import { ForbiddenException } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import type { AgeBand, AgeCapability } from './lib/age-policy.types';

/**
 * 403 with `message: 'age_restricted'` plus the denied capability and the
 * caller's band, so clients can show the right localized explanation
 * (or the age prompt when the band is `undeclared`).
 */
export class AgeRestrictedException extends ForbiddenException {
  constructor(
    readonly capability: AgeCapability,
    readonly band: AgeBand,
  ) {
    super({ message: 'age_restricted', capability, band });
  }
}

/**
 * Socket gateways: run an age check and surface a denial as a WsException
 * (`{ message: 'age_restricted', capability, band }`) instead of the
 * generic "Internal server error" Nest emits for HTTP exceptions.
 */
export async function wsAgeCheck(check: Promise<void>): Promise<void> {
  try {
    await check;
  } catch (err) {
    if (err instanceof AgeRestrictedException) {
      throw new WsException({
        message: 'age_restricted',
        capability: err.capability,
        band: err.band,
      });
    }
    throw err;
  }
}
