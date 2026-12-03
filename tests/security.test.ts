import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeCleanDomain,
  assertSafePublicUrl,
  maskSecret,
  sanitizeCredentialsForClient,
  sanitizeText,
  escapeHtml,
  checkRateLimit,
  resetRateLimitsForTests,
} from '../src/lib/security/validators.ts';

describe('TangentCore Security & Input Validators', () => {
  beforeEach(() => {
    resetRateLimitsForTests();
  });

  it('normalizes valid public domains and strips protocols/paths', () => {
    assert.equal(normalizeCleanDomain('https://www.ApexAgency.io/pricing?ref=1'), 'apexagency.io');
    assert.equal(normalizeCleanDomain('clientbrand.co.in'), 'clientbrand.co.in');
  });

  it('rejects private IPs, localhost, and internal domains against SSRF', () => {
    const blocked = [
      'localhost',
      '127.0.0.1',
      '10.0.0.5',
      '192.168.1.10',
      '169.254.169.254',
      '172.16.0.1',
      'internal-db.local',
      'metadata.google.internal',
      'notadomain',
    ];
    for (const d of blocked) {
      assert.throws(() => normalizeCleanDomain(d), /Invalid|not permitted|valid public domain/i);
    }
  });

  it('validates safe public URLs and blocks restricted SSRF URLs', () => {
    const safe = assertSafePublicUrl('https://clientbrand.com/blog/ai-visibility');
    assert.equal(safe.hostname, 'clientbrand.com');

    const unsafeUrls = [
      'file:///etc/passwd',
      'javascript:alert(1)',
      'ftp://files.example.com',
      'http://127.0.0.1:8080/admin',
      'http://169.254.169.254/latest/meta-data/',
      'http://10.20.30.40/internal',
      'http://192.168.0.1/',
      'http://localhost:3000/api/admin',
      'http://[fe80::1]/',
    ];
    for (const u of unsafeUrls) {
      assert.throws(() => assertSafePublicUrl(u));
    }
  });

  it('masks integration secrets so tokens and passwords never leak to the client', () => {
    assert.equal(maskSecret('sk-ant-supersecret9876'), '••••9876');
    assert.equal(maskSecret('short'), '••••••');

    const sanitized = sanitizeCredentialsForClient({
      siteUrl: 'https://clientbrand.com',
      username: 'agency_admin',
      apiKey: 'wp-app-password-secret-1234',
      accessToken: 'ghp_super_secret_token_9999',
    });

    assert.equal(sanitized.siteUrl, 'https://clientbrand.com');
    assert.equal(sanitized.username, 'agency_admin');
    assert.equal(sanitized.apiKey, undefined);
    assert.equal(sanitized.accessToken, undefined);
    assert.equal(sanitized.apiKeyMasked, '••••1234');
    assert.equal(sanitized.accessTokenMasked, '••••9999');
    assert.equal(sanitized.has_apiKey, true);
  });

  it('sanitizes control characters and escapes HTML entities', () => {
    assert.equal(sanitizeText('Hello\x00World\x1F!', 50), 'Hello World !');
    assert.equal(
      escapeHtml('<script>alert("xss")</script> & \'test\''),
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;'
    );
  });

  it('enforces sliding-window rate limits per user bucket', () => {
    const r1 = checkRateLimit('user_1', 2, 60_000);
    const r2 = checkRateLimit('user_1', 2, 60_000);
    const r3 = checkRateLimit('user_1', 2, 60_000);
    assert.equal(r1.allowed, true);
    assert.equal(r2.allowed, true);
    assert.equal(r3.allowed, false);
    assert.equal(r3.remaining, 0);
  });
});
