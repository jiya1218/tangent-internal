/**
 * TangentCore Security & Input Validation Utilities
 * - SSRF-safe public URL validation
 * - Strict domain normalization
 * - Integration secret masking (prevents leaking tokens/passwords to clients)
 * - In-memory sliding-window rate limiting
 */

const PRIVATE_IPV4_PATTERNS = [
  /^127\./, // Loopback
  /^10\./, // RFC1918 Class A
  /^192\.168\./, // RFC1918 Class C
  /^169\.254\./, // Link-local & cloud metadata (169.254.169.254)
  /^0\./, // Current network
  /^100\.(6[4-9]|[7-9][0-9]|1[0-1][0-9]|12[0-7])\./, // CGNAT
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // RFC1918 Class B
];

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  '0.0.0.0',
  '::1',
  '[::1]',
  'metadata.google.internal',
  '169.254.169.254',
]);

export function normalizeCleanDomain(rawInput: string): string {
  const cleaned = String(rawInput || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .split('?')[0]
    .split('#')[0]
    .split(':')[0]
    .trim();

  if (!cleaned || cleaned.length > 253) {
    throw new Error('Invalid domain name');
  }
  if (BLOCKED_HOSTNAMES.has(cleaned) || cleaned.endsWith('.local') || cleaned.endsWith('.internal')) {
    throw new Error('Private or internal domains are not permitted');
  }
  if (PRIVATE_IPV4_PATTERNS.some((re) => re.test(cleaned))) {
    throw new Error('Private IP addresses are not permitted');
  }
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(cleaned)) {
    throw new Error('Please provide a valid public domain (e.g. clientbrand.com)');
  }
  return cleaned;
}

export function assertSafePublicUrl(rawUrl: string): URL {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) {
    throw new Error('URL is required');
  }

  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed);
  const withProto = hasScheme ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withProto);
  } catch {
    throw new Error('Malformed URL');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only HTTP and HTTPS protocols are allowed');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    BLOCKED_HOSTNAMES.has(host) ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost') ||
    host.startsWith('[fe80:') ||
    host.startsWith('[fc') ||
    host.startsWith('[fd')
  ) {
    throw new Error('Target host is restricted for security');
  }

  if (PRIVATE_IPV4_PATTERNS.some((re) => re.test(host))) {
    throw new Error('Private IP network ranges are restricted for security');
  }

  return parsed;
}

export function maskSecret(value: unknown): string {
  const str = String(value || '').trim();
  if (!str) return '';
  if (str.length <= 6) return '••••••';
  return `••••${str.slice(-4)}`;
}

const SENSITIVE_KEY_RE = /(token|secret|password|key|auth|bearer|credential)/i;

export function sanitizeCredentialsForClient(
  creds: Record<string, unknown> | null | undefined
): Record<string, unknown> {
  if (!creds || typeof creds !== 'object') return {};
  const safe: Record<string, unknown> = {};

  for (const [k, v] of Object.entries(creds)) {
    if (SENSITIVE_KEY_RE.test(k)) {
      safe[`${k}Masked`] = maskSecret(v);
      safe[`has_${k}`] = Boolean(v && String(v).trim().length > 0);
    } else if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
      safe[k] = v;
    }
  }
  return safe;
}

export function sanitizeText(input: unknown, maxLen = 500): string {
  return String(input || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Sliding-window in-memory rate limiter for expensive AI / crawl endpoints
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(
  bucketKey: string,
  maxRequests = 30,
  windowMs = 60_000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (rateBuckets.get(bucketKey) || []).filter((ts) => ts > cutoff);

  if (timestamps.length >= maxRequests) {
    rateBuckets.set(bucketKey, timestamps);
    return { allowed: false, remaining: 0 };
  }

  timestamps.push(now);
  rateBuckets.set(bucketKey, timestamps);
  return { allowed: true, remaining: Math.max(0, maxRequests - timestamps.length) };
}

export function resetRateLimitsForTests() {
  rateBuckets.clear();
}
