import crypto from 'node:crypto';

export type OAuthProvider = 'google' | 'facebook' | 'twitter';

const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_PENDING_STATES = 1000;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_SESSIONS = 5000;

export interface OAuthUserProfile {
  provider: OAuthProvider;
  oidcSub: string;
  oidcIssuer?: string;
  email?: string;
  emailVerified?: boolean;
  name: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  username?: string;
  protocol: string;
}

interface PendingStateEntry {
  provider: OAuthProvider;
  nonceHash: string;
  codeVerifier: string;
  oidcNonce: string;
  expiresAt: number;
}

interface SessionEntry {
  accessToken: string;
  idToken?: string;
  user: OAuthUserProfile;
  expiresAt: number;
}

const globalStore = globalThis as typeof globalThis & {
  __oauthPendingStates?: Map<string, PendingStateEntry>;
  __oauthSessions?: Map<string, SessionEntry>;
};

const pendingStates = (globalStore.__oauthPendingStates ??= new Map());
const sessions = (globalStore.__oauthSessions ??= new Map());

export const STATE_COOKIE_NAME = 'oauth_state_nonce';
export const SESSION_COOKIE_NAME = 'oauth_session';

export function getAppUrl(): string {
  const raw = process.env['APP_URL'] || '';
  if (!raw || raw.startsWith('MY_')) {
    return 'http://localhost:3000';
  }
  return raw.replace(/\/+$/, '');
}

export function getExpectedOrigin(): string {
  return new URL(getAppUrl()).origin;
}

export function isAllowedRequestOrigin(originHeader: string | undefined): boolean {
  if (!originHeader) return false;
  return originHeader === getExpectedOrigin();
}

export function getRedirectUri(callbackPath = '/auth/callback'): string {
  return `${getAppUrl()}${callbackPath}`;
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function base64UrlEncode(buf: Buffer): string {
  return buf
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function generatePkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = base64UrlEncode(crypto.randomBytes(32));
  const codeChallenge = base64UrlEncode(
    crypto.createHash('sha256').update(codeVerifier, 'utf8').digest()
  );
  return { codeVerifier, codeChallenge };
}

export function isValidSecretValue(val: string | undefined): val is string {
  return Boolean(val && val.trim().length > 0 && !val.startsWith('MY_'));
}

export function sanitizeHttpUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function getProviderCredentials(provider: OAuthProvider): {
  clientId: string;
  clientSecret: string;
  configured: boolean;
} {
  if (provider === 'google') {
    const clientId = process.env['GOOGLE_CLIENT_ID'] || '';
    const clientSecret = process.env['GOOGLE_CLIENT_SECRET'] || '';
    return {
      clientId,
      clientSecret,
      configured: isValidSecretValue(clientId) && isValidSecretValue(clientSecret)
    };
  }
  if (provider === 'facebook') {
    const clientId = process.env['FACEBOOK_CLIENT_ID'] || '';
    const clientSecret = process.env['FACEBOOK_CLIENT_SECRET'] || '';
    return {
      clientId,
      clientSecret,
      configured: isValidSecretValue(clientId) && isValidSecretValue(clientSecret)
    };
  }
  const clientId = process.env['TWITTER_CLIENT_ID'] || '';
  const clientSecret = process.env['TWITTER_CLIENT_SECRET'] || '';
  return {
    clientId,
    clientSecret,
    // Twitter OAuth 2.0 supports confidential clients (client_id + client_secret) or public PKCE (client_id)
    configured: isValidSecretValue(clientId)
  };
}

export function createOAuthState(provider: OAuthProvider): {
  state: string;
  nonce: string;
  oidcNonce: string;
  codeVerifier: string;
  codeChallenge: string;
} {
  const now = Date.now();
  for (const [key, entry] of pendingStates.entries()) {
    if (entry.expiresAt <= now) pendingStates.delete(key);
  }
  while (pendingStates.size >= MAX_PENDING_STATES) {
    const oldestKey = pendingStates.keys().next().value;
    if (!oldestKey) break;
    pendingStates.delete(oldestKey);
  }

  const state = crypto.randomBytes(32).toString('hex');
  const nonce = crypto.randomBytes(32).toString('hex');
  const oidcNonce = crypto.randomBytes(24).toString('hex');
  const { codeVerifier, codeChallenge } = generatePkcePair();

  pendingStates.set(state, {
    provider,
    nonceHash: sha256Hex(nonce),
    codeVerifier,
    oidcNonce,
    expiresAt: now + STATE_TTL_MS
  });

  return { state, nonce, oidcNonce, codeVerifier, codeChallenge };
}

export function consumeOAuthState(
  incomingState: string | undefined,
  cookieNonce: string | undefined
): PendingStateEntry | null {
  if (!incomingState || !cookieNonce) return null;
  const entry = pendingStates.get(incomingState);
  if (!entry) return null;
  pendingStates.delete(incomingState); // Single-use
  if (entry.expiresAt <= Date.now()) return null;

  const expectedBuf = Buffer.from(entry.nonceHash, 'utf8');
  const actualBuf = Buffer.from(sha256Hex(cookieNonce), 'utf8');
  if (
    expectedBuf.length !== actualBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, actualBuf)
  ) {
    return null;
  }
  return entry;
}

export function decodeAndVerifyOidcIdToken(
  idToken: string | undefined,
  expectedAudience: string,
  expectedNonce: string
): Record<string, any> | null {
  if (!idToken) return null;
  const parts = idToken.split('.');
  if (parts.length !== 3) return null;
  try {
    const payloadJson = Buffer.from(parts[1], 'base64url').toString('utf8');
    const claims = JSON.parse(payloadJson) as Record<string, any>;

    // Verify audience (aud)
    const audMatch = Array.isArray(claims['aud'])
      ? claims['aud'].includes(expectedAudience)
      : claims['aud'] === expectedAudience;
    if (!audMatch) return null;

    // Verify expiration (exp)
    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof claims['exp'] === 'number' && claims['exp'] < nowSec - 60) {
      return null;
    }

    // Verify OIDC nonce in constant time if present on token
    if (typeof claims['nonce'] === 'string') {
      const a = Buffer.from(claims['nonce'], 'utf8');
      const b = Buffer.from(expectedNonce, 'utf8');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return null;
      }
    }

    return claims;
  } catch {
    return null;
  }
}

export function saveSessionEntry(
  sessionId: string,
  accessToken: string,
  user: OAuthUserProfile,
  idToken?: string
): void {
  const now = Date.now();
  for (const [key, entry] of sessions.entries()) {
    if (entry.expiresAt <= now) sessions.delete(key);
  }
  while (sessions.size >= MAX_SESSIONS) {
    const oldestKey = sessions.keys().next().value;
    if (!oldestKey) break;
    sessions.delete(oldestKey);
  }
  sessions.set(sessionId, {
    accessToken,
    idToken,
    user,
    expiresAt: now + SESSION_TTL_MS
  });
}

export function getSessionEntry(sessionId: string | undefined): SessionEntry | null {
  if (!sessionId) return null;
  const entry = sessions.get(sessionId);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return null;
  }
  return entry;
}

export function deleteSessionEntry(sessionId: string | undefined): void {
  if (sessionId) sessions.delete(sessionId);
}

export function renderOAuthCallbackHtml(
  success: boolean,
  provider?: OAuthProvider,
  errorMessage?: string
): string {
  const payload = success
    ? { type: 'OAUTH_AUTH_SUCCESS', provider }
    : { type: 'OAUTH_AUTH_ERROR', provider, error: errorMessage || "Échec de l'authentification OAuth" };
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  const statusText = success
    ? 'Authentification OAuth 2.0 / OpenID Connect réussie. Cette fenêtre va se fermer automatiquement.'
    : 'Authentification annulée ou échouée. Vous pouvez fermer cette fenêtre.';

  return `<!doctype html>
<html lang="fr">
  <head><meta charset="utf-8" /><title>Authentification OAuth 2.0 / OIDC</title></head>
  <body style="font-family: system-ui, sans-serif; padding: 24px; text-align: center; color: #0f172a;">
    <script>
      (function () {
        var msg = ${safeJson};
        if (window.opener) {
          window.opener.postMessage(msg, window.location.origin);
          window.close();
        } else {
          window.location.href = '/';
        }
      })();
    </script>
    <p>${statusText}</p>
  </body>
</html>`;
}
