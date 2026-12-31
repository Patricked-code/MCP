import { consoleStyleHash, consoleStyleTag } from './web/consoleUi.js';
import type { Express, Request, Response } from 'express';
import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { createWebRateLimit } from './web/requestRateLimit.js';
import { env } from './config/env.js';
import { logger } from './logger.js';
import { getDefaultOAuthRefreshGrantService, refreshStartupFailure, type OAuthRefreshGrantService } from './oauthRefreshTokens.js';
import { getDefaultOAuthAuthorizationCodeService, type OAuthAuthorizationCodeRecord } from './oauthAuthorizationCodes.js';
import { recordOAuthAttemptEntry, recordOAuthAttemptCallback, recordOAuthAttemptTokenIssued, recordOAuthAttemptRefreshIssued, recordOAuthAttemptFailed } from './tools/oauthCorrelation.js';

const DEFAULT_ISSUER = 'https://mcp.wealthtechinnovations.com';
const ACCESS_TOKEN_TTL_SECONDS = Math.max(
  300,
  Number.parseInt(process.env.MCP_OAUTH_ACCESS_TOKEN_TTL_SECONDS || '3600', 10)
);
const AUTHORIZATION_CODE_TTL_MS = Math.max(
  60,
  Number.parseInt(process.env.MCP_OAUTH_CODE_TTL_SECONDS || '300', 10)
) * 1000;

const AUTHORIZATION_CONSENT_TTL_MS = 10 * 60 * 1000;
const WEB_CONSENT_TTL_MS = 10 * 60 * 1000;
const HS256_MINIMUM_KEY_BYTES = 32;

const SUPPORTED_SCOPES = ['mcp:read', 'mcp:write', 'offline_access'] as const;

type SupportedScope = typeof SUPPORTED_SCOPES[number];

type OAuthTokenPayload = {
  typ: 'wealthtech-mcp-oauth';
  iss: string;
  aud: string;
  resource: string;
  sub: string;
  client_id: string;
  scope: string;
  iat: number;
  exp: number;
  jti: string;
  oauth_attempt_ref?: string;
  grant_id?: string;
};

export type VerifiedOauthIdentity = {
  subject: string;
  clientId: string;
  scopes: string[];
  expiresAt: number;
  oauthAttemptRef?: string;
  oauthGrantId?: string;
};

type RegisterOAuthRoutesOptions = {
  isAuthenticated: (req: Request) => boolean;
  /** Authenticated server-owned principal, never a client_id or query parameter. */
  authenticatedSubject?: (req: Request) => string | null;
  /** Server-owned service, injectable for isolated HTTP integration tests. */
  refreshGrantService?: OAuthRefreshGrantService | null;
};

function normalizeBaseUrl(value: string): string {
  return value.trim().replace(/\/+$/, '');
}

export function oauthIssuer(): string {
  return normalizeBaseUrl(process.env.MCP_WEB_BASE_URL || DEFAULT_ISSUER);
}

function normalizeResourceAlias(value: string): string {
  const normalized = normalizeBaseUrl(value);
  const issuer = oauthIssuer();

  if (normalized === issuer || normalized === `${issuer}/mcp`) {
    return issuer;
  }

  return normalized;
}

function isValidOAuthResource(value: string): boolean {
  return normalizeResourceAlias(value) === oauthIssuer();
}

export function protectedResourceMetadataUrl(): string {
  return `${oauthIssuer()}/.well-known/oauth-protected-resource`;
}

export function oauthChallengeHeader(scope = 'mcp:read'): string {
  return `Bearer resource_metadata="${protectedResourceMetadataUrl()}", scope="${scope}"`;
}

function oauthSecret(): string {
  return env.MCP_AUTH_TOKEN;
}

function base64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replaceAll('=', '')
    .replaceAll('+', '-')
    .replaceAll('/', '_');
}

function base64UrlJson(value: unknown): string {
  return base64Url(JSON.stringify(value));
}

function base64UrlToBuffer(value: string): Buffer {
  const normalized = value.replaceAll('-', '+').replaceAll('_', '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  return Buffer.from(padded, 'base64');
}

function hmac(input: string): string {
  return base64Url(createHmac('sha256', oauthSecret()).update(input).digest());
}

function safeEqualString(actual: string, expected: string): boolean {
  const actualBuffer = Buffer.from(actual);
  const expectedBuffer = Buffer.from(expected);

  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}

function getSingleQueryParam(req: Request, name: string): string | undefined {
  const value = req.query[name];

  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value) && typeof value[0] === 'string') {
    return value[0];
  }

  return undefined;
}

function getSingleBodyParam(req: Request, name: string): string | undefined {
  const body = req.body as Record<string, unknown> | undefined;
  const value = body?.[name];

  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value) && typeof value[0] === 'string') {
    return value[0];
  }

  return undefined;
}

function isHttpsOrLocalUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

function normalizeScopeString(rawScope: string | undefined): string {
  const requested = (rawScope || 'mcp:read')
    .split(/\s+/)
    .map((scope) => scope.trim())
    .filter((scope): scope is SupportedScope => SUPPORTED_SCOPES.includes(scope as SupportedScope));

  const scopes = new Set<SupportedScope>(requested.length > 0 ? requested : ['mcp:read']);

  if (scopes.has('mcp:write')) {
    scopes.add('mcp:read');
  }

  return [...scopes].join(' ');
}

function buildAuthorizationServerMetadata(refreshEnabled:boolean) {
  const issuer = oauthIssuer();

  return {
    issuer,
    authorization_endpoint: `${issuer}/oauth/authorize`,
    token_endpoint: `${issuer}/oauth/token`,
    response_types_supported: ['code'],
    grant_types_supported: refreshEnabled ? ['authorization_code', 'refresh_token'] : ['authorization_code'],
    code_challenge_methods_supported: ['S256'],
    token_endpoint_auth_methods_supported: ['none'],
    scopes_supported: SUPPORTED_SCOPES.filter(scope=>refreshEnabled||scope!=='offline_access'),
    client_id_metadata_document_supported: true
  };
}

function buildProtectedResourceMetadata(refreshEnabled:boolean) {
  const issuer = oauthIssuer();

  return {
    resource: issuer,
    authorization_servers: [issuer],
    scopes_supported: SUPPORTED_SCOPES.filter(scope=>refreshEnabled||scope!=='offline_access'),
    bearer_methods_supported: ['header'],
    resource_documentation: `${issuer}/dashboard`
  };
}

function issueAuthorizationCode(record: OAuthAuthorizationCodeRecord): Promise<string> {
  return getDefaultOAuthAuthorizationCodeService().issue(record);
}

function signAccessToken(payload: OAuthTokenPayload): string {
  const header = base64UrlJson({ alg: 'HS256', typ: 'JWT' });
  const body = base64UrlJson(payload);
  const signingInput = `${header}.${body}`;
  const signature = hmac(signingInput);

  return `${signingInput}.${signature}`;
}

function parseAccessToken(token: string): OAuthTokenPayload | null {
  const [header, body, signature] = token.split('.');

  if (!header || !body || !signature) {
    return null;
  }

  const signingInput = `${header}.${body}`;
  const expectedSignature = hmac(signingInput);

  if (!safeEqualString(signature, expectedSignature)) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlToBuffer(body).toString('utf8')) as Partial<OAuthTokenPayload>;

    if (
      payload.typ !== 'wealthtech-mcp-oauth' ||
      typeof payload.iss !== 'string' ||
      typeof payload.aud !== 'string' ||
      typeof payload.resource !== 'string' ||
      typeof payload.sub !== 'string' ||
      typeof payload.client_id !== 'string' ||
      typeof payload.scope !== 'string' ||
      typeof payload.iat !== 'number' ||
      typeof payload.exp !== 'number' ||
      typeof payload.jti !== 'string'
    ) {
      return null;
    }

    return payload as OAuthTokenPayload;
  } catch {
    return null;
  }
}

export function inspectOauthAccessToken(
  token: string,
  requiredScope?: string
): VerifiedOauthIdentity | null {
  const payload = parseAccessToken(token);
  const issuer = oauthIssuer();
  const nowSeconds = Math.floor(Date.now() / 1000);

  if (!payload) {
    return null;
  }

  if (payload.iss !== issuer || payload.aud !== issuer || normalizeResourceAlias(payload.resource) !== issuer) {
    return null;
  }

  if (payload.exp <= nowSeconds || payload.iat > nowSeconds + 60) {
    return null;
  }

  const scopes = [...new Set(payload.scope.split(/\s+/).filter(Boolean))];
  if (requiredScope !== undefined && !scopes.includes(requiredScope)) {
    return null;
  }

  if (
    payload.oauth_attempt_ref !== undefined
    && !/^oa_[A-Za-z0-9_-]{22,64}$/.test(payload.oauth_attempt_ref)
  ) {
    return null;
  }
  if (
    payload.grant_id !== undefined
    && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(payload.grant_id)
  ) {
    return null;
  }

  return {
    subject: payload.sub,
    clientId: payload.client_id,
    scopes,
    expiresAt: payload.exp,
    ...(payload.oauth_attempt_ref ? { oauthAttemptRef: payload.oauth_attempt_ref } : {}),
    ...(payload.grant_id ? { oauthGrantId: payload.grant_id } : {})
  };
}

export function verifyOauthAccessToken(token: string, requiredScope = 'mcp:read'): boolean {
  return inspectOauthAccessToken(token, requiredScope) !== null;
}

function sendOAuthError(res: Response, status: number, error: string, description: string): void {
  res.status(status).json({
    error,
    error_description: description
  });
}

function redirectToLogin(req: Request, res: Response): void {
  res.redirect(`/login?next=${encodeURIComponent(req.originalUrl || '/oauth/authorize')}`);
}

type AuthorizationConsentRequest = {
  responseType: string;
  clientId: string;
  redirectUri: string;
  state: string | undefined;
  scope: string;
  resource: string;
  codeChallenge: string;
  codeChallengeMethod: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function consentTicketSignature(request: AuthorizationConsentRequest, expiresAt: number): string {
  return hmac(`wealthtech-mcp-oauth-consent:v1\n${JSON.stringify([
    expiresAt,
    request.responseType,
    request.clientId,
    request.redirectUri,
    request.state ?? '',
    request.scope,
    request.resource,
    request.codeChallenge,
    request.codeChallengeMethod
  ])}`);
}

function issueConsentTicket(request: AuthorizationConsentRequest): string {
  const expiresAt = Date.now() + AUTHORIZATION_CONSENT_TTL_MS;
  return `${expiresAt}.${consentTicketSignature(request, expiresAt)}`;
}

function verifyConsentTicket(request: AuthorizationConsentRequest, ticket: string | undefined): boolean {
  const [expiresRaw, signature, extra] = (ticket ?? '').split('.');
  const expiresAt = Number(expiresRaw);

  if (extra !== undefined || !signature || !Number.isSafeInteger(expiresAt) || expiresAt <= Date.now()) {
    return false;
  }

  return safeEqualString(signature, consentTicketSignature(request, expiresAt));
}

function webConsentSignature(purpose: string, binding: string, expiresAt: number): string {
  return hmac(`wealthtech-mcp-web-consent:v1\n${JSON.stringify([expiresAt, purpose, binding])}`);
}

/**
 * E3 (TB-W3-E3-01): a signed, expiring consent ticket for a web mutation,
 * domain-separated from the OAuth consent and bound to its purpose and to the
 * web session that rendered the consent.
 */
export function issueWebConsentTicket(purpose: string, binding: string, now = Date.now()): string {
  const expiresAt = now + WEB_CONSENT_TTL_MS;
  return `${expiresAt}.${webConsentSignature(purpose, binding, expiresAt)}`;
}

export function verifyWebConsentTicket(purpose: string, ticket: unknown, binding: string, now = Date.now()): boolean {
  if (typeof ticket !== 'string') return false;
  const [expiresRaw, signature, extra] = ticket.split('.');
  const expiresAt = Number(expiresRaw);
  if (
    extra !== undefined
    || !signature
    || !Number.isSafeInteger(expiresAt)
    || expiresAt <= now
    || expiresAt > now + WEB_CONSENT_TTL_MS
  ) {
    return false;
  }
  return safeEqualString(signature, webConsentSignature(purpose, binding, expiresAt));
}

/**
 * Return only bounded reason codes. Never include header values, cookies,
 * OAuth parameters, client identifiers, or tokens in operational evidence.
 */
// Process-local, bounded aggregate; reset on restart. No request identifiers or headers.
const oauthConsentProvenanceCounts = {
  fetch_site_mismatch: 0,
  origin_mismatch: 0
};
const oauthOriginMismatchClasses = {
  public_origin_with_nonpublic_issuer: 0,
  origin_missing_or_invalid: 0,
  other_origin: 0
};
const oauthOriginWireClasses = {
  opaque_null: 0,
  malformed_or_missing: 0,
  noncanonical_valid: 0
};
const oauthIssuerPublicOriginMatch = () => {
  try { return new URL(oauthIssuer()).origin === new URL(DEFAULT_ISSUER).origin; }
  catch { return false; }
};
function classifyRejectedOrigin(req: Request): keyof typeof oauthOriginMismatchClasses {
  const origin = req.header('origin');
  if (!origin) return 'origin_missing_or_invalid';
  try {
    const parsed = new URL(origin);
    if (parsed.origin !== origin) return 'origin_missing_or_invalid';
    if (parsed.origin === new URL(DEFAULT_ISSUER).origin && !oauthIssuerPublicOriginMatch()) {
      return 'public_origin_with_nonpublic_issuer';
    }
  } catch { return 'origin_missing_or_invalid'; }
  return 'other_origin';
}

export function getOauthConsentProvenanceEvidence(): string {
  return JSON.stringify({
    schemaVersion: 1,
    authority: 'OAuth Consent Provenance',
    scope: 'current_process_since_start',
    persistent: false,
    mutationAllowed: false,
    counts: { ...oauthConsentProvenanceCounts },
    issuerMatchesPublicOrigin: oauthIssuerPublicOriginMatch(),
    originMismatchClasses: { ...oauthOriginMismatchClasses },
    originWireClasses: { ...oauthOriginWireClasses }
  });
}

export function consentOriginRejectionReason(req: Request): 'fetch_site_mismatch' | 'origin_mismatch' | null {
  const fetchSite = req.header('sec-fetch-site');
  if (fetchSite !== undefined && fetchSite !== 'same-origin') {
    return 'fetch_site_mismatch';
  }

  const origin = req.header('origin');
  if (origin !== undefined && origin !== new URL(oauthIssuer()).origin) {
    return 'origin_mismatch';
  }
  return null;
}

export function isSameOriginSubmission(req: Request): boolean {
  return consentOriginRejectionReason(req) === null;
}

function renderAuthorizationConsent(res: Response, request: AuthorizationConsentRequest): void {
  const redirectOrigin = new URL(request.redirectUri).origin;
  const hidden = (name: string, value: string) => (
    `<input type="hidden" name="${name}" value="${escapeHtml(value)}">`
  );

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader(
    'Content-Security-Policy',
    `default-src 'none'; style-src ${consoleStyleHash}; form-action 'self' ${redirectOrigin}; frame-ancestors 'none'; base-uri 'none'`
  );
  res.status(200).type('html').send(`<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Autoriser une connexion MCP</title>
  ${consoleStyleTag}
</head>
<body>
  <main class="wt-card wt-consent">
    <h1>Autoriser une connexion MCP</h1>
    <p>Une application demande un accès au serveur MCP WealthTech avec votre session opérateur.</p>
    <dl>
      <dt>Redirection vers</dt>
      <dd>${escapeHtml(redirectOrigin)}</dd>
      <dt>Client</dt>
      <dd>${escapeHtml(request.clientId)}</dd>
      <dt>Accès demandé</dt>
      <dd>${escapeHtml(request.scope)}</dd>
    </dl>
    <p>N'autorisez que si vous venez de lancer cette connexion depuis cette application.</p>
    <form method="post" action="/oauth/authorize">
      ${hidden('response_type', request.responseType)}
      ${hidden('client_id', request.clientId)}
      ${hidden('redirect_uri', request.redirectUri)}
      ${request.state === undefined ? '' : hidden('state', request.state)}
      ${hidden('scope', request.scope)}
      ${hidden('resource', request.resource)}
      ${hidden('code_challenge', request.codeChallenge)}
      ${hidden('code_challenge_method', request.codeChallengeMethod)}
      ${hidden('consent_ticket', issueConsentTicket(request))}
      <div class="wt-links">
        <button type="submit" name="decision" value="deny">Refuser</button>
        <button type="submit" name="decision" value="approve">Autoriser</button>
      </div>
    </form>
  </main>
</body>
</html>`);
}

function denyAuthorization(res: Response, request: AuthorizationConsentRequest): void {
  const redirectTarget = new URL(request.redirectUri);
  redirectTarget.searchParams.set('error', 'access_denied');

  if (request.state) {
    redirectTarget.searchParams.set('state', request.state);
  }

  redirectTarget.searchParams.set('iss', oauthIssuer());

  logger.info({ clientId: request.clientId, reasonCode: 'oauth_consent_denied' }, 'Autorisation OAuth MCP refusée');
  res.redirect(302, redirectTarget.toString());
}

async function handleAuthorizeDecision(
  req: Request,
  res: Response,
  isAuthenticated: (req: Request) => boolean,
  refreshEnabled:boolean,
  authenticatedSubject?: (req: Request) => string | null
): Promise<void> {
  if (!isAuthenticated(req)) {
    sendOAuthError(res, 401, 'access_denied', 'Une session opérateur est requise pour autoriser une connexion.');
    return;
  }

  // Some embedded browsers submit the server-rendered form with an opaque
  // Origin. Permit that narrowly only when Fetch Metadata proves same-origin
  // navigation and the exact OAuth request carries a valid signed consent ticket.
  // Other origins (including cross-site null Origin) remain rejected.
  const opaqueSameOriginForm = req.header('origin') === 'null'
    && req.header('sec-fetch-site') === 'same-origin'
    && req.is('application/x-www-form-urlencoded') === 'application/x-www-form-urlencoded';
  const opaqueConsentRequest: AuthorizationConsentRequest | null = opaqueSameOriginForm
    ? {
        responseType: getSingleBodyParam(req, 'response_type') ?? '',
        clientId: getSingleBodyParam(req, 'client_id') ?? '',
        redirectUri: getSingleBodyParam(req, 'redirect_uri') ?? '',
        state: getSingleBodyParam(req, 'state'),
        scope: normalizeScopeString(getSingleBodyParam(req, 'scope')),
        resource: normalizeResourceAlias(getSingleBodyParam(req, 'resource') || oauthIssuer()),
        codeChallenge: getSingleBodyParam(req, 'code_challenge') ?? '',
        codeChallengeMethod: getSingleBodyParam(req, 'code_challenge_method') ?? ''
      }
    : null;
  const validOpaqueConsent = opaqueConsentRequest !== null
    && opaqueConsentRequest.responseType === 'code'
    && Boolean(opaqueConsentRequest.clientId && opaqueConsentRequest.redirectUri && opaqueConsentRequest.codeChallenge)
    && opaqueConsentRequest.codeChallengeMethod === 'S256'
    && verifyConsentTicket(opaqueConsentRequest, getSingleBodyParam(req, 'consent_ticket'));
  const consentOriginReason = validOpaqueConsent ? null : consentOriginRejectionReason(req);
  if (consentOriginReason !== null) {
    oauthConsentProvenanceCounts[consentOriginReason] = Math.min(
      Number.MAX_SAFE_INTEGER,
      oauthConsentProvenanceCounts[consentOriginReason] + 1
    );
    if (consentOriginReason === 'origin_mismatch') {
      const classification = classifyRejectedOrigin(req);
      oauthOriginMismatchClasses[classification] = Math.min(
        Number.MAX_SAFE_INTEGER, oauthOriginMismatchClasses[classification] + 1
      );
      const wireClass = req.header('origin') === 'null'
        ? 'opaque_null'
        : classification === 'origin_missing_or_invalid'
          ? 'malformed_or_missing'
          : 'noncanonical_valid';
      oauthOriginWireClasses[wireClass] = Math.min(
        Number.MAX_SAFE_INTEGER, oauthOriginWireClasses[wireClass] + 1
      );
    }
    logger.warn({ reasonCode: consentOriginReason }, 'Décision OAuth refusée par le contrôle de provenance');
    sendOAuthError(res, 403, 'access_denied', "La décision d'autorisation doit provenir de la page de consentement.");
    return;
  }

  const decision = getSingleBodyParam(req, 'decision');
  if (decision === 'approve') {
    await handleAuthorize(req, res, isAuthenticated, getSingleBodyParam, 'APPROVED', authenticatedSubject,refreshEnabled);
    return;
  }

  if (decision === 'deny') {
    await handleAuthorize(req, res, isAuthenticated, getSingleBodyParam, 'DENIED', authenticatedSubject,refreshEnabled);
    return;
  }

  sendOAuthError(res, 400, 'invalid_request', 'decision doit valoir approve ou deny.');
}

async function handleAuthorize(
  req: Request,
  res: Response,
  isAuthenticated: (req: Request) => boolean,
  readParam: (req: Request, name: string) => string | undefined = getSingleQueryParam,
  consent: 'REQUIRED' | 'APPROVED' | 'DENIED' = 'REQUIRED',
  authenticatedSubject?: (req: Request) => string | null,
  refreshEnabled=false
): Promise<void> {
  if (!isAuthenticated(req)) {
    redirectToLogin(req, res);
    return;
  }

  const responseType = readParam(req, 'response_type');
  const clientId = readParam(req, 'client_id');
  const redirectUri = readParam(req, 'redirect_uri');
  const state = readParam(req, 'state');
  const scope = normalizeScopeString(readParam(req, 'scope'));
  const resource = normalizeResourceAlias(readParam(req, 'resource') || oauthIssuer());
  const codeChallenge = readParam(req, 'code_challenge');
  const codeChallengeMethod = readParam(req, 'code_challenge_method');

  if(!refreshEnabled&&scope.split(/\s+/).includes('offline_access')){
    sendOAuthError(res,400,'invalid_scope','Le renouvellement OAuth est indisponible.');
    return;
  }

  if (responseType !== 'code') {
    sendOAuthError(res, 400, 'unsupported_response_type', 'Seul response_type=code est supporté.');
    return;
  }

  if (!clientId || !redirectUri || !codeChallenge) {
    sendOAuthError(res, 400, 'invalid_request', 'client_id, redirect_uri et code_challenge sont obligatoires.');
    return;
  }

  if (!isHttpsOrLocalUrl(redirectUri)) {
    sendOAuthError(res, 400, 'invalid_request', 'redirect_uri doit être une URL HTTPS ou locale.');
    return;
  }

  if (codeChallengeMethod !== 'S256') {
    sendOAuthError(res, 400, 'invalid_request', 'code_challenge_method=S256 est obligatoire.');
    return;
  }

  if (!isValidOAuthResource(resource)) {
    sendOAuthError(res, 400, 'invalid_target', 'Le paramètre resource ne correspond pas au serveur MCP WealthTech.');
    return;
  }

  const consentRequest: AuthorizationConsentRequest = {
    responseType,
    clientId,
    redirectUri,
    state,
    scope,
    resource,
    codeChallenge,
    codeChallengeMethod
  };

  if (consent === 'REQUIRED') {
    renderAuthorizationConsent(res, consentRequest);
    return;
  }

  if (!verifyConsentTicket(consentRequest, readParam(req, 'consent_ticket'))) {
    sendOAuthError(res, 400, 'invalid_request', 'Consentement absent, expiré ou ne correspondant pas à la demande.');
    return;
  }

  if (consent === 'DENIED') {
    denyAuthorization(res, consentRequest);
    return;
  }

  // The OAuth principal must be established by the server-side web login.
  // Never derive sub from client_id, redirect_uri, bearer token text or query.
  const subject = authenticatedSubject ? authenticatedSubject(req) : 'wealthtech-mcp-admin';
  if (!subject || !['wealthtech-mcp-admin', 'wealthtech-mcp-c26-agent'].includes(subject)) {
    sendOAuthError(res, 401, 'access_denied', 'Identité OAuth vérifiée requise.');
    return;
  }
  const oauthAttemptRef = `oa_${base64Url(randomBytes(16))}`;
  const code = await issueAuthorizationCode({
    clientId,
    redirectUri,
    scope,
    resource,
    codeChallenge,
    codeChallengeMethod: 'S256',
    expiresAt: Date.now() + AUTHORIZATION_CODE_TTL_MS,
    subject,
    oauthAttemptRef
  });

  const redirectTarget = new URL(redirectUri);
  redirectTarget.searchParams.set('code', code);

  if (state) {
    redirectTarget.searchParams.set('state', state);
  }

  redirectTarget.searchParams.set('iss', oauthIssuer());

  recordOAuthAttemptEntry(oauthAttemptRef, clientId, subject, scope);
  logger.info({ clientId, scope, resource, oauthAttemptRef }, 'Code OAuth MCP généré');
  res.redirect(302, redirectTarget.toString());
}

function issueAccessToken(input: {
  subject: string;
  clientId: string;
  scope: string;
  oauthAttemptRef: string;
  oauthGrantId: string;
}): string {
  const nowSeconds = Math.floor(Date.now() / 1000);
  return signAccessToken({
    typ: 'wealthtech-mcp-oauth',
    iss: oauthIssuer(),
    aud: oauthIssuer(),
    resource: oauthIssuer(),
    sub: input.subject,
    client_id: input.clientId,
    scope: input.scope,
    iat: nowSeconds,
    exp: nowSeconds + ACCESS_TOKEN_TTL_SECONDS,
    jti: base64Url(randomBytes(16)),
    oauth_attempt_ref: input.oauthAttemptRef,
    grant_id: input.oauthGrantId
  });
}

async function handleToken(req: Request, res: Response,
  refreshService: OAuthRefreshGrantService | null
): Promise<void> {

  const grantType = getSingleBodyParam(req, 'grant_type');

  if (grantType === 'refresh_token') {
    if(!refreshService){
      sendOAuthError(res,400,'unsupported_grant_type','Le renouvellement OAuth est indisponible.');
      return;
    }
    const refreshToken = getSingleBodyParam(req, 'refresh_token');
    const clientId = getSingleBodyParam(req, 'client_id');
    const resource = normalizeResourceAlias(getSingleBodyParam(req, 'resource') || oauthIssuer());

    if (!refreshToken) {
      sendOAuthError(res, 400, 'invalid_request', 'refresh_token est obligatoire.');
      return;
    }
    if (!isValidOAuthResource(resource)) {
      sendOAuthError(res, 400, 'invalid_target', 'Le paramètre resource ne correspond pas au serveur MCP WealthTech.');
      return;
    }

    try {
      const rotated = await refreshService.rotate({
        refreshToken,
        ...(clientId ? { clientId } : {}),
        resource
      });
      const accessToken = issueAccessToken({
        subject: rotated.subject,
        clientId: rotated.clientId,
        scope: rotated.scopes.join(' '),
        oauthAttemptRef: rotated.oauthAttemptRef,
        oauthGrantId: rotated.grantId
      });

      res.json({
        access_token: accessToken,
        refresh_token: rotated.refreshToken,
        token_type: 'Bearer',
        expires_in: ACCESS_TOKEN_TTL_SECONDS,
        scope: rotated.scopes.join(' ')
      });
      return;
    } catch (error) {
      const code = error instanceof Error ? error.message : 'OAUTH_REFRESH_FAILED';
      logger.warn({ reasonCode: code }, 'Refresh OAuth MCP refusé');
      sendOAuthError(res, 400, 'invalid_grant', 'Refresh token absent, expiré, révoqué ou rejoué.');
      return;
    }
  }

  if (grantType !== 'authorization_code') {
    sendOAuthError(res, 400, 'unsupported_grant_type', 'grant_type doit être authorization_code ou refresh_token.');
    return;
  }

  const code = getSingleBodyParam(req, 'code');
  const redirectUri = getSingleBodyParam(req, 'redirect_uri');
  const clientId = getSingleBodyParam(req, 'client_id');
  const codeVerifier = getSingleBodyParam(req, 'code_verifier');
  const resource = normalizeResourceAlias(getSingleBodyParam(req, 'resource') || oauthIssuer());

  if (!code || !redirectUri || !clientId || !codeVerifier) {
    sendOAuthError(res, 400, 'invalid_request', 'code, redirect_uri, client_id et code_verifier sont obligatoires.');
    return;
  }

  // Shared atomic consume burns a code once, even for failed client/PKCE checks.
  const record = await getDefaultOAuthAuthorizationCodeService().consume(code);

  if (!record || record.expiresAt <= Date.now()) {
    sendOAuthError(res, 400, 'invalid_grant', 'Code OAuth absent, expiré ou déjà utilisé.');
    return;
  }

  if (record.redirectUri !== redirectUri || record.clientId !== clientId || record.resource !== resource) {
    if (record.oauthAttemptRef) recordOAuthAttemptFailed(record.oauthAttemptRef, 'PARAMETER_MISMATCH');
    sendOAuthError(res, 400, 'invalid_grant', 'Les paramètres OAuth ne correspondent pas au code émis.');
    return;
  }

  const expectedChallenge = base64Url(createHash('sha256').update(codeVerifier).digest());

  if (!safeEqualString(expectedChallenge, record.codeChallenge)) {
    if (record.oauthAttemptRef) recordOAuthAttemptFailed(record.oauthAttemptRef, 'PKCE_VERIFICATION_FAILED');
    sendOAuthError(res, 400, 'invalid_grant', 'Vérification PKCE échouée.');
    return;
  }

  if (record.oauthAttemptRef) recordOAuthAttemptCallback(record.oauthAttemptRef);

  const oauthGrantId = randomUUID();
  const accessToken = issueAccessToken({
    subject: record.subject,
    clientId,
    scope: record.scope,
    oauthAttemptRef: record.oauthAttemptRef,
    oauthGrantId
  });

  if (record.oauthAttemptRef) recordOAuthAttemptTokenIssued(record.oauthAttemptRef, oauthGrantId);

  if (record.scope.split(/\s+/).includes('offline_access')) {
    if(!refreshService){
      sendOAuthError(res,500,'server_error','Le renouvellement OAuth est indisponible.');
      return;
    }
    const refresh = await refreshService.issue({
      subject: record.subject,
      clientId,
      resource,
      scopes: record.scope.split(/\s+/).filter(Boolean),
      oauthAttemptRef: record.oauthAttemptRef,
      grantId: oauthGrantId
    });
    if (record.oauthAttemptRef) recordOAuthAttemptRefreshIssued(record.oauthAttemptRef);
    res.json({
      access_token: accessToken,
      refresh_token: refresh.refreshToken,
      token_type: 'Bearer',
      expires_in: ACCESS_TOKEN_TTL_SECONDS,
      scope: record.scope
    });
    return;
  }

  res.json({
    access_token: accessToken,
    token_type: 'Bearer',
    expires_in: ACCESS_TOKEN_TTL_SECONDS,
    scope: record.scope
  });
}

export function registerOauthRoutes(app: Express, options: RegisterOAuthRoutesOptions): void {
  // Keep legacy authorization_code + PKCE available when either key is
  // unsuitable for refresh. HS256 requires at least 256 bits (RFC 7518 §3.2).
  let refreshService: OAuthRefreshGrantService | null = null;
  if (Buffer.byteLength(oauthSecret(), 'utf8') < HS256_MINIMUM_KEY_BYTES) {
    logger.warn({ reasonCode: 'OAUTH_REFRESH_HS256_KEY_TOO_SHORT' }, 'Renouvellement OAuth désactivé');
  } else if (options.refreshGrantService !== undefined) {
    refreshService = options.refreshGrantService;
  } else {
    try {
      refreshService = getDefaultOAuthRefreshGrantService();
    } catch (error) {
      logger.warn({ reasonCode: 'OAUTH_REFRESH_INTEGRITY_KEY_UNAVAILABLE', refreshFailure: refreshStartupFailure(error) }, 'Renouvellement OAuth désactivé');
    }
  }
  const refreshEnabled=refreshService!==null;
  const discoveryRateLimit = createWebRateLimit('mcp-oauth-discovery', 240);
  const authorizeRateLimit = createWebRateLimit('mcp-oauth-authorize', 240);
  const tokenRateLimit = createWebRateLimit('mcp-oauth-token', 240);

  app.get('/.well-known/oauth-protected-resource', discoveryRateLimit, (_req, res) => {
    res.json(buildProtectedResourceMetadata(refreshEnabled));
  });

  app.get('/.well-known/oauth-authorization-server', discoveryRateLimit, (_req, res) => {
    res.json(buildAuthorizationServerMetadata(refreshEnabled));
  });

  const authorizationFailure = (res: Response) => (_error: unknown) => {
    // Never expose raw code, store file paths or credentials in an OAuth error.
    logger.error({ reasonCode: 'OAUTH_AUTH_CODE_STORE_UNAVAILABLE' }, 'Échec persistance code OAuth');
    if (!res.headersSent) {
      sendOAuthError(res, 500, 'server_error', 'Le serveur OAuth ne peut pas traiter l’autorisation.');
    }
  };

  app.get('/oauth/authorize', authorizeRateLimit, (req, res) => {
    void handleAuthorize(req, res, options.isAuthenticated, getSingleQueryParam, 'REQUIRED', options.authenticatedSubject,refreshEnabled).catch(authorizationFailure(res));
  });

  app.post('/oauth/authorize', authorizeRateLimit, (req, res) => {
    void handleAuthorizeDecision(req, res, options.isAuthenticated,refreshEnabled,options.authenticatedSubject).catch(authorizationFailure(res));
  });

  app.post('/oauth/token', tokenRateLimit, async (req, res) => {
    try {
      await handleToken(req, res, refreshService);
    } catch (error) {
      logger.error({ error }, 'Erreur token OAuth MCP');
      if (!res.headersSent) {
        sendOAuthError(res, 500, 'server_error', 'Le serveur OAuth n’a pas pu traiter la requête.');
      }
    }
  });
}
