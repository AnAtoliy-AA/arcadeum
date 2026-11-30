import { ForbiddenException } from '@nestjs/common';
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
