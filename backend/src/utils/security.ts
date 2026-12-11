import crypto from 'node:crypto';
import { env } from '../config/env.js';

export interface TokenPayload {
  sub: string;
  email: string;
  role: 'admin';
  iat: number;
  exp: number;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function signAuthToken(
  payload: Omit<TokenPayload, 'iat' | 'exp'>,
  ttlSeconds = 60 * 60 * 12
): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: TokenPayload = {
    ...payload,
    iat: now,
    exp: now + ttlSeconds
  };
  const headerSegment = base64UrlEncode(
    JSON.stringify({ alg: 'HS256', typ: 'JWT' })
  );
  const payloadSegment = base64UrlEncode(JSON.stringify(fullPayload));
  const signingInput = `${headerSegment}.${payloadSegment}`;
  const signature = crypto
    .createHmac('sha256', env.JWT_SECRET)
    .update(signingInput)
    .digest('base64url');

  return `${signingInput}.${signature}`;
}

export function verifyAuthToken(token: string): TokenPayload | null {
  const segments = token.split('.');
  if (segments.length !== 3) return null;

  const [headerSegment, payloadSegment, signatureSegment] = segments;
  if (!headerSegment || !payloadSegment || !signatureSegment) return null;

  const signingInput = `${headerSegment}.${payloadSegment}`;
  const expectedSig = crypto
    .createHmac('sha256', env.JWT_SECRET)
    .update(signingInput)
    .digest('base64url');

  const actualBuf = Buffer.from(signatureSegment, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (
    actualBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(actualBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const decoded = JSON.parse(base64UrlDecode(payloadSegment)) as TokenPayload;
    const now = Math.floor(Date.now() / 1000);
    if (
      typeof decoded.exp !== 'number' ||
      decoded.exp < now ||
      decoded.role !== 'admin' ||
      typeof decoded.sub !== 'string'
    ) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}
