import { SetMetadata } from '@nestjs/common';

export const ALLOW_BLOCKED_KEY = 'auth:allowBlocked';

/**
 * Marks a route that a blocked (banned, suspended or age-locked) account may
 * still reach with a valid access token: reading the age status, seeing a
 * moderation decision and appealing it, data export and account deletion.
 * Every other JwtAuthGuard route rejects blocked accounts with a 401.
 */
export const AllowBlocked = (): MethodDecorator & ClassDecorator =>
  SetMetadata(ALLOW_BLOCKED_KEY, true);
