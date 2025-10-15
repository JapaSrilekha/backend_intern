'use server';

import { cookies } from 'next/headers';
import type { SessionPayload } from '@/lib/definitions';

const sessionCookieName = 'api_fortress_session';

// This is a mock encryption. In a real app, use a library like 'iron-session' and a strong secret from env variables.
async function encrypt(payload: SessionPayload): Promise<string> {
  const payloadString = JSON.stringify(payload);
  // This is NOT real encryption. It's just Base64 encoding for demonstration.
  return Buffer.from(payloadString).toString('base64');
}

// This is a mock decryption.
async function decrypt(encryptedPayload: string): Promise<SessionPayload | null> {
  try {
    const payloadString = Buffer.from(encryptedPayload, 'base64').toString('ascii');
    const payload = JSON.parse(payloadString) as SessionPayload;

    // Check expiry
    if (new Date(payload.expiresAt) < new Date()) {
      return null;
    }
    return payload;
  } catch (error) {
    console.error('Failed to decrypt session:', error);
    return null;
  }
}

export async function createSession(userId: string, role: 'user' | 'admin') {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  const sessionPayload: SessionPayload = { userId, role, expiresAt: expiresAt.toISOString() };

  const encryptedSession = await encrypt(sessionPayload);

  cookies().set(sessionCookieName, encryptedSession, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookie = cookies().get(sessionCookieName)?.value;
  if (!cookie) {
    return null;
  }
  return decrypt(cookie);
}

export async function deleteSession() {
  cookies().delete(sessionCookieName, { path: '/' });
}
