import { getEnvNumber, getRequiredEnv } from '../../common/env/env.service';

export const ACCESS_TTL_SECONDS = getEnvNumber('ACCESS_TTL_SECONDS', 900);
export const REFRESH_TTL_SECONDS = getEnvNumber('REFRESH_TTL_SECONDS', 60 * 60 * 24 * 7);

/** Read a required secret, and fail loudly if it is missing. */
export function getSecret(name: 'JWT_ACCESS_SECRET' | 'JWT_REFRESH_SECRET'): string {
  return getRequiredEnv(name);
}

export interface JwtPayload {
  sub: string; // user id
  email?: string;
}
