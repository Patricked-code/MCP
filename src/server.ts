import { createAdmissionsRouter } from './web/admissions.js';
import { consoleNav, consoleStyleTag, viewportTag } from './web/consoleUi.js';
import express from 'express';
import escapeHtmlString from 'escape-html';
import { readFile, stat } from 'node:fs/promises';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createTransportHistory, createTransportHistorySink } from './transports/history.js';
import { HttpHostTransportRegistry } from './transports/httpRegistry.js';
import { HttpActivity } from './transports/httpActivity.js';
import { createGracefulShutdown } from './transports/shutdown.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { isInitializeRequest } from '@modelcontextprotocol/sdk/types.js';
import { env } from './config/env.js';
import {
  C26_OAUTH_COOKIE_NAME,
  C26_OAUTH_COOKIE_PATH,
  resolveVerifiedOAuthWebSubject,
  sealC26OAuthSession
} from './oauthC26WebIdentity.js';
import { requireBearerToken } from './auth.js';
import { createCugJourneyGuideRouter, cugJourneyGuidePath } from './cug/journeyGuide.js';
import { createCugRouter, registerCugAdmissionTool } from './cug/admission.js';
import { registerGrtResumeTool } from './cug/grtResumeTool.js';
import { cugAdmission, cugEnabled, cugOrigin, cugGrtResumeRead } from './cug/wiring.js';
import { createCugWebhookRouter, createCugWebhookReceiptStore, readCugWebhookSecret } from './cug/webhook.js';
import {
  isSameOriginSubmission,
  issueWebConsentTicket,
  inspectOauthAccessToken,
  registerOauthRoutes,
  verifyWebConsentTicket
} from './oauth.js';
import { logger } from './logger.js';
import { createInfrastructureLifecycleRouter } from './web/infrastructureLifecycle.js';
import { registerReadOnlyTools } from './tools/readOnly.js';
import { registerScopedWriteTools } from './tools/writeScoped.js';
import { registerE2AutomaticActivationTool } from './tools/e2Activation.js';
import { registerE2OwnerTools } from './tools/e2OwnerTools.js';
import { governedContextInstructions } from './tools/governedContext.js';
import { getGovernedContextToolDependencies } from './tools/governedContext.js';
import { getGovernedSessionToolDependencies } from './tools/governedSessions.js';
import {
  loadGovernedDashboardContext,
  renderGovernedContextDashboardDisabledSection,
  renderGovernedContextDashboardSection
} from './governedContext/dashboard.js';
import {
  decorateScopedWriteServer,
  getDefaultScopedWriteGateDependencies
} from './governance/scopedWriteGate.js';
import { operationalMemoryConfig } from './operationalMemory/config.js';
import { getDefaultOperationalEventJournal } from './operationalMemory/eventJournal.js';
import {
  getDefaultClientObservationRecorder,
  getDefaultSyntheticProbeClock
} from './operationalMemory/clientPresence.js';
import { startOperationalMemoryMaintenance } from './operationalMemory/maintenance.js';
import {
  downloadGithubArchiveWithServerCredential,
  getGithubConnectionStatus,
  githubJsonRequestWithServerCredential,
  renderGithubConnectionPage,
  saveGithubToken,
  validateGithubToken
} from './github/connection.js';
import {
  readGitRegistry,
  readGitRegistryProjectEvidence,
  recordGithubConnection,
  renderGitSettingsPage
} from './github/registry.js';
import { deriveRepositoryMappingCompletion, isSafeWebReturnPath, safeWebReturnPath } from './governedContext/contextCompletion.js';
import { createWebRateLimit } from './web/requestRateLimit.js';
import { decideConnectConsent } from './github/connectConsent.js';
import { createGithubDeployRouter } from './deploy/routes.js';
import { projectG1Evidence } from './deploy/g1Documentation.js';
import { diagnoseG1Unverified } from './deploy/g1ProofDiagnostics.js';
import { liveStateEngine } from './liveState/engine.js';
import {
  verifyGithubOidcToken,
  verifyGithubReadonlyEvidenceOidcToken,
  verifyGithubStablecoinFastForwardOidcToken,
  verifyGithubRepositorySshOidcToken,
  verifyGithubRepositorySshCaBootstrapOidcToken
} from './deploy/githubOidc.js';
import { createGithubReadonlyEvidenceRouter } from './evidence/githubReadonlyRoutes.js';
import { getOauthConsentProvenanceEvidence } from './oauth.js';
import { projectGitRegistryReadinessEvidence } from './evidence/gitRegistryReadinessProbe.js';
import { createStablecoinFastForwardRouter } from './stablecoin/githubFastForward.js';
import { createGithubRepositorySshAccessRouter } from './ssh/githubRepositoryAccessRoutes.js';
import { createGithubRepositorySshCaBootstrapRouter } from './ssh/githubRepositoryCaBootstrapRoutes.js';
import { signRepositorySshCertificate } from './ssh/repositoryCertificate.js';
import { runGuardedCommand, runReadOnlyCommand } from './ssh/client.js';
import { decorateRegistrationCatalogServer } from './currentState/toolCatalog.js';
import { readServerMapConfiguration } from './liveState/targetProject.js';
import { createProjectRuntimeProvisioningRouter } from './provisioning/routes.js';
import { createPleskSubdomainRouter } from './provisioning/pleskWebRoutes.js';
import { createPleskGovernedWebExecutionBridge } from './provisioning/pleskGovernedWebExecutionBridge.js';
import type { PleskVerifiedMcpAuthorityProof } from './provisioning/pleskHttpToMcpAdmission.js';
import type { PleskGovernedReleaseEvidence } from './provisioning/pleskGovernedReleaseGate.js';
import {
  createPleskWebTransportPairing,
  type PleskWebTransportPairing
} from './provisioning/pleskWebTransportPairing.js';
import { registerPleskWebMcpPairingTool } from './provisioning/pleskMcpPairingTool.js';
import { createGovernPilotRouter } from './provisioning/governPilotRoutes.js';
import { createIamCredentialRegistryRouter, planIamS2RegistryTargets, selectIamS2RegistryScopes, type IamRegistryReadScope, type IamRegistryReadProjection } from './web/iamCredentialRegistry.js';
import { createCockpitRouter } from './web/cockpitRoutes.js';
import { loadDurableGithubCredentialRegistryProjection, loadDurableGithubCredentialDeclarationsProjection } from './tools/durableAccounts.js';
import { mintGithubAppRepoToken } from './github/appInstallationToken.js';
import { downloadGovernPilotArchive } from './github/governPilotArchiveSource.js';
import { downloadGithubArchive } from './provisioning/sourceArchive.js';
import { stageGovernPilot, readGovernPilot, GOUVERN_RUNTIME_ROOT, GOUVERN_SHA } from './provisioning/governPilot.js';
import { parseAllowedPleskParents } from './tools/pleskProvisioning.js';
import { executeProjectRuntimeProvisioning } from './provisioning/runtimeExecutor.js';
import { createProjectRuntimeExecutionDependencies } from './provisioning/wiring.js';
import { isActiveGovernedTaskStatus } from './operationalMemory/taskQueue.js';
import {
  getGovernedTaskToolDependencies,
  registerGovernedTaskMutationTools,
  registerGovernedTaskReadTools
} from './tools/governedTasks.js';

const WEB_SESSION_COOKIE = 'mcp_web_session';
const C26_OAUTH_AUTHORIZE_PATH = '/oauth/authorize';
const WEB_SESSION_MAX_AGE_SECONDS = Math.max(1, Number.parseInt(process.env.MCP_SESSION_TTL_HOURS || '8', 10)) * 60 * 60;

function mcpAuthSecret(): string {
  const value = env.MCP_AUTH_TOKEN;
  if (!value) throw new Error('MCP auth token is missing');
  return value;
}

function escapeHtml(value: unknown): string {
  return escapeHtmlString(String(value ?? ''));
}

function signSession(expiresAt: number): string {
  return createHmac('sha256', mcpAuthSecret()).update(String(expiresAt)).digest('hex');
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;

  for (const part of cookieHeader.split(';')) {
    const [rawKey, ...rawValue] = part.trim().split('=');
    if (!rawKey || rawValue.length === 0) continue;
    cookies[rawKey] = decodeURIComponent(rawValue.join('='));
  }

  return cookies;
}

function isValidWebSession(cookieValue: string | undefined): boolean {
  if (!cookieValue) return false;

  const [expiresRaw, signature] = cookieValue.split('.');
  const expiresAt = Number(expiresRaw);

  if (!Number.isFinite(expiresAt) || !signature || expiresAt < Date.now() || !/^[a-f0-9]{64}$/i.test(signature)) {
    return false;
  }

  const expectedBuffer = Buffer.from(signSession(expiresAt), 'hex');
  const actualBuffer = Buffer.from(signature, 'hex');

  return expectedBuffer.length === actualBuffer.length && timingSafeEqual(expectedBuffer, actualBuffer);
}

function tokenMatches(input: string): boolean {
  const expected = Buffer.from(mcpAuthSecret());
  const actual = Buffer.from(input);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function secureCookieAttribute(): string {
  const baseUrl = process.env.MCP_WEB_BASE_URL || '';
  return env.NODE_ENV === 'production' || baseUrl.startsWith('https://') ? '; Secure' : '';
}

function createWebSessionCookie(): string {
  const expiresAt = Date.now() + WEB_SESSION_MAX_AGE_SECONDS * 1000;
  const value = `${expiresAt}.${signSession(expiresAt)}`;
  return `${WEB_SESSION_COOKIE}=${encodeURIComponent(value)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${WEB_SESSION_MAX_AGE_SECONDS}${secureCookieAttribute()}`;
}

function clearWebSessionCookie(): string {
  return `${WEB_SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secureCookieAttribute()}`;
}

/** E3: consent tickets are bound to the web session that rendered the consent. */
function webConsentBinding(req: express.Request): string {
  return parseCookies(req.header('cookie'))[WEB_SESSION_COOKIE] ?? '';
}

function isWebAuthenticated(req: express.Request): boolean {
  const authorization = req.header('authorization') ?? '';

  if (authorization.startsWith('Bearer ') && authorization.slice('Bearer '.length) === mcpAuthSecret()) {
    return true;
  }

  return isValidWebSession(parseCookies(req.header('cookie'))[WEB_SESSION_COOKIE]);
}

/**
 * C26 cookie is scoped to /oauth and is never accepted by requireWebLogin,
 * dashboard, git, Plesk, or the historical MCP Bearer middleware.
 */
function oauthAuthenticatedSubject(req: express.Request): string | null {
  return resolveVerifiedOAuthWebSubject(isWebAuthenticated(req), req.header('cookie'));
}

function isOAuthWebAuthenticated(req: express.Request): boolean {
  return oauthAuthenticatedSubject(req) !== null;
}

function requireWebLogin(req: express.Request, res: express.Response, next: express.NextFunction): void {
  if (isWebAuthenticated(req)) {
    next();
    return;
  }

  if (req.accepts('html')) {
    res.redirect(`/login?next=${encodeURIComponent(req.originalUrl || '/dashboard')}`);
    return;
  }

  res.status(401).json({ error: 'mcp_web_login_required' });
}

function renderLoginPage(error?: string, next = '/dashboard'): string {
  const safeError = error ? `<p class="wt-error" role="alert">${escapeHtml(error)}</p>` : '';
  // E2: a completion link returns to the surface that asks for the missing context.
  const destination = next === '/dashboard'
    ? ''
    : `<p>Après connexion, vous reprendrez la page demandée <code>${escapeHtml(next)}</code>.</p>`;

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Connexion MCP WealthTech</title>
  ${consoleStyleTag}
</head>
<body>
  <main class="wt-login">
    <h1>Connexion MCP WealthTech</h1>
    <p>Saisissez votre jeton MCP pour accéder à la console.</p>
    ${destination}
    ${safeError}
    <form method="post" action="/login">
      <input type="hidden" name="next" value="${escapeHtml(next)}" />
      <label for="mcp-login-token">Jeton MCP</label>
      <input id="mcp-login-token" name="token" type="password" autocomplete="current-password" required autofocus />
      <button type="submit">Accéder</button>
    </form>
    <p><a href="${cugJourneyGuidePath}">Guide de création et de reprise CUG / GRT</a></p>
  </main>
</body>
</html>`;
}

function sendWebLoginPage(res: express.Response, status: number, next: string, error?: string): void {
  res.set({
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    'Referrer-Policy': 'no-referrer'
  }).status(status).type('html').send(renderLoginPage(error, next));
}

export function registerWebLoginRoutes(app: express.Express, readC26Secret?: () => string | null): void {
  const loginFormRateLimit = createWebRateLimit('mcp-web-login-form', 120);
  const loginRateLimit = createWebRateLimit('mcp-web-login', 30, true);
  const logoutRateLimit = createWebRateLimit('mcp-web-logout', 120);
  const c26MaxAgeSeconds = Math.min(WEB_SESSION_MAX_AGE_SECONDS, 86_400);

  app.get('/login', loginFormRateLimit, (req, res) => {
    const next = safeWebReturnPath(req.query.next);
    sendWebLoginPage(res, 200, next);
  });

  app.post('/login', loginRateLimit, (req, res) => {
    const token = typeof req.body?.token === 'string' ? req.body.token : '';
    const next = req.body?.next;

    // The existing admin login stays byte-for-byte compatible. The optional
    // C26 credential is separate and creates an OAuth-path-only cookie.
    if (tokenMatches(token)) {
      res.setHeader('Set-Cookie', createWebSessionCookie());
      if (isSafeWebReturnPath(next)) {
        // A root dot segment fixes the URL authority and resolves to the same local path.
        res.redirect('/.' + next);
      } else {
        res.redirect('/dashboard');
      }
      return;
    }
    const c26Session = sealC26OAuthSession(token, { maxAgeSeconds: c26MaxAgeSeconds, readSecret: readC26Secret });
    if (c26Session !== null) {
      if (isSafeWebReturnPath(next) && next.split(/[?#]/, 1)[0] === C26_OAUTH_AUTHORIZE_PATH) {
        res.cookie(C26_OAUTH_COOKIE_NAME, c26Session, {
          httpOnly: true,
          secure: true,
          sameSite: 'lax',
          path: C26_OAUTH_COOKIE_PATH,
          maxAge: c26MaxAgeSeconds * 1000
        });
        res.redirect(C26_OAUTH_AUTHORIZE_PATH + next.slice(C26_OAUTH_AUTHORIZE_PATH.length));
      } else {
        sendWebLoginPage(res, 403, C26_OAUTH_AUTHORIZE_PATH, 'Ce compte est réservé à OAuth.');
      }
      return;
    }

    sendWebLoginPage(res, 401, safeWebReturnPath(next), 'Token MCP invalide.');
  });

  app.get('/logout', logoutRateLimit, (_req, res) => {
    res.setHeader('Set-Cookie', clearWebSessionCookie());
    res.clearCookie(C26_OAUTH_COOKIE_NAME, {
      httpOnly: true, secure: true, sameSite: 'lax', path: C26_OAUTH_COOKIE_PATH
    });
    res.redirect('/login');
  });
}

function normalizeAccountParam(value: string): string {
  return value.trim().replace(/^@/, '').replace(/[^A-Za-z0-9_.-]/g, '');
}

function nav(): string {
  return `<nav class="wt-links" aria-label="Accès rapides GitHub">
    <a href="/github/status">Statut GitHub JSON</a>
    <a href="/github/Patricked-code">Patricked-code</a>
    <a href="/github/chainsolutions-wealthtech">chainsolutions-wealthtech</a>
  </nav>`;
}

async function renderDashboardPage(): Promise<string> {
  const [status, registry, governedContext, activeSessionCount] = await Promise.all([
    getGithubConnectionStatus(),
    readGitRegistry(),
    loadGovernedDashboardContext(operationalMemoryConfig.enabled, () => (
      getGovernedContextToolDependencies().context.getCurrent({
        governedSessionId: null,
        workBranch: null,
        request: {
          transportSessionId: 'web-dashboard',
          identity: {
            principalId: null,
            clientId: 'wealthtech-dashboard',
            assurance: 'declared_only'
          }
        }
      })
    )),
    loadGovernedDashboardContext(operationalMemoryConfig.enabled, () => (
      getGovernedSessionToolDependencies().sessions.countActiveSessions()
    ))
  ]);
  const connected = status.connected ? 'connecté' : 'non connecté';

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>MCP WealthTech — Dashboard</title>
  ${viewportTag}${consoleStyleTag}
</head>
<body>
  ${consoleNav()}
  <main class="wt-main">
  <h1>MCP WealthTech — Tableau de bord</h1>
  <p class="wt-copy">Consultez les connexions, les dépôts et l’état gouverné du service.</p>
  <div class="wt-links" aria-label="Parcours opérateur">
    <a class="wt-action" href="/admissions">Choisir un parcours d’admission</a>
    <a class="wt-action wt-secondary" href="/provisioning/project-runtime">Voir les cibles S1</a>
  </div>
  ${nav()}
  <div class="wt-grid">
  <section class="wt-card"><h2>GitHub</h2>
  <p>Connexion : <strong>${escapeHtml(connected)}</strong></p>
  <p>Compte : <strong>${escapeHtml(status.login || 'non détecté')}</strong></p>
  <p>Organisation : <strong>${escapeHtml(status.org || 'non définie')}</strong></p>
  <p>Repos visibles : <strong>${escapeHtml(status.reposVisible ?? 'n/a')}</strong></p>
  <p>Expiration token : <strong>${escapeHtml(status.tokenExpiresAt || 'non communiquée')}</strong></p>

  </section><section class="wt-card"><h2>MCP</h2>
  <p>Service : <strong>wealthtech_ssh_bridge</strong></p>
  <p>Mode : <strong>${env.ENABLE_WRITE_TOOLS ? 'read-only-plus-scoped-write' : 'read-only-first'}</strong></p>
  <p>GitHub bootstrapped : <strong>${env.MCP_GITHUB_BOOTSTRAPPED ? 'oui' : 'non'}</strong></p>
  <p>Token GitHub : <code>${escapeHtml(status.tokenFile)}</code></p>

  </section><section class="wt-card"><h2>Registre Git</h2>
  <p>Comptes enregistrés : <strong>${registry.accounts.length}</strong></p>
  <p>Mappings repo ↔ serveur : <strong>${registry.repoMappings.length}</strong></p>
  <p>Dernière mise à jour : <strong>${escapeHtml(registry.updatedAt)}</strong></p>
  <p><a href="/git/status">Voir JSON</a></p></section></div>

  ${governedContext
    ? renderGovernedContextDashboardSection(governedContext, activeSessionCount ?? 0)
    : renderGovernedContextDashboardDisabledSection()}
</main></body>
</html>`;
}

function startGovernedOperationalMemoryMaintenance(): ReturnType<typeof startOperationalMemoryMaintenance> | undefined {
  if (!operationalMemoryConfig.enabled) return;
  const operational = getGovernedSessionToolDependencies();
  const tasks = getGovernedTaskToolDependencies();
  const journal = getDefaultOperationalEventJournal({
    filePath: operationalMemoryConfig.eventJournalPath,
    maxBytes: operationalMemoryConfig.eventMaxBytes,
    archives: operationalMemoryConfig.eventArchives
  });
  return startOperationalMemoryMaintenance({
    expireSessions: () => operational.sessions.expireIdleSessions(),
    expireLocks: () => operational.locks.expireLocks(),
    reconcileSessionLockIds: () => operational.locks.reconcileSessionLockIds(),
    requeueTerminalTasks: () => tasks.lifecycle.run(
      () => tasks.queue.requeueTerminalSessionTasks()
    ),
    intervalMs: 60_000,
    async onCycle(summary) {
      if (
        summary.expiredSessionCount === 0
        && summary.expiredLockCount === 0
        && summary.requeuedTaskCount === 0
      ) return;
      await journal.append({
        type: 'maintenance.completed',
        governedSessionId: null,
        metadata: summary
      });
    },
    onError() {
      logger.warn({ reasonCode: 'operational_maintenance_failed' },
        'Maintenance de la mémoire opérationnelle impossible');
    }
  });
}

function addGithubNav(html: string): string {
  return html.replace(
    '<h1>WealthTech MCP — Connexion GitHub</h1>',
    `<h1>WealthTech MCP — Connexion GitHub</h1>${nav()}`
  );
}

function renderAccountPage(account: string, githubPageHtml: string): string {
  return githubPageHtml.replace(
    '<h1>WealthTech MCP — Connexion GitHub</h1>',
    `<h1>WealthTech MCP — Compte GitHub ${escapeHtml(account)}</h1>${nav()}`
  );
}

export function buildMcpServer(pairing?:PleskWebTransportPairing, activity?: HttpActivity): McpServer {
  const instance = new McpServer({
    name: 'wealthtech_ssh_bridge',
    version: '0.1.0'
  }, {
    instructions: governedContextInstructions(operationalMemoryConfig.enabled)
  });

  const server = activity?.registrations(instance) ?? instance;
  registerReadOnlyTools(decorateRegistrationCatalogServer(server, 'read'));
  registerCugAdmissionTool(decorateRegistrationCatalogServer(server, 'read'), cugAdmission);
  registerGrtResumeTool(decorateRegistrationCatalogServer(server, 'read'), cugGrtResumeRead);
  if(pairing){
    // Authenticated ToolExtra, not a browser field, is the only transport source.
    registerPleskWebMcpPairingTool(
      decorateScopedWriteServer(
        decorateRegistrationCatalogServer(server, 'operational-write'),
        getDefaultScopedWriteGateDependencies()
      ),pairing
    );
  }
  const taskDependencies = getGovernedTaskToolDependencies();
  registerGovernedTaskReadTools(
    decorateRegistrationCatalogServer(server, 'read'),
    taskDependencies
  );
  registerGovernedTaskMutationTools(
    decorateScopedWriteServer(
      decorateRegistrationCatalogServer(server, 'operational-write'),
      getDefaultScopedWriteGateDependencies()
    ),
    taskDependencies
  );
  // E2 owner selection is available even in read-only mode. The operation is
  // classified as operational-write because its correction branch CAN mutate
  // S1, but the callback separately enforces ENABLE_WRITE_TOOLS + allow_write.
  registerE2AutomaticActivationTool(
    decorateScopedWriteServer(
      decorateRegistrationCatalogServer(server, 'operational-write'),
      getDefaultScopedWriteGateDependencies()
    )
  );
  registerE2OwnerTools(
    decorateScopedWriteServer(
      decorateRegistrationCatalogServer(server, 'operational-write'),
      getDefaultScopedWriteGateDependencies()
    )
  );
  if (env.ENABLE_WRITE_TOOLS) {
    registerScopedWriteTools(decorateScopedWriteServer(
      decorateRegistrationCatalogServer(server, 'scoped-write'),
      getDefaultScopedWriteGateDependencies()
    ));
  }

  return instance;
}

/** Register the actual HTTP profile before accepting requests or collecting
 * Live State. The first unconnected server is reused exactly once; subsequent
 * transports receive fresh SDK servers with the same registration contract.
 * No tool handler is invoked and no governed session or transport is created.
 */
export function createHttpMcpServerFactory(pairing: PleskWebTransportPairing) {
  const activity = new HttpActivity();
  let first: McpServer | undefined = buildMcpServer(pairing, activity);
  return Object.assign(() => {
    if (!first) return buildMcpServer(pairing, activity);
    const server = first;
    first = undefined;
    return server;
  }, { activity });
}

export async function startHttpServer(options: {
  /** Optional local-only profile. The OS assigns a free port on IPv4 loopback. */
  onLoopbackListening?: (port: number) => void;
  stopBackground?: () => void | Promise<void>;
  drainBackground?: () => void | Promise<void>;
} = {}): Promise<void> {
  if (operationalMemoryConfig.enabled) {
    await getGovernedTaskToolDependencies().ready();
  }
  const pairing=createPleskWebTransportPairing({
    now:()=>Date.now(),
    lookupSessionId:id=>getGovernedSessionToolDependencies().sessions.lookupGovernedSessionId(id),
    inspectOauth:inspectOauthAccessToken
  });
  const createTransportServer = createHttpMcpServerFactory(pairing);
  const app = express();
  let stopping = false;
  app.use((_req, res, next) => {
    if (stopping) {
      res.status(503).json({ error: 'server_shutting_down' });
      return;
    }
    next();
  });
  app.use(createGithubDeployRouter({
    verifyOidc: verifyGithubOidcToken,
    readG1Evidence: async (sha) => {
      const state = await liveStateEngine.reconcileNow();
      const evidence = projectG1Evidence(state, sha);
      return evidence.status === 'UNVERIFIED'
        ? { status: 'UNVERIFIED' as const, reasonCodes: diagnoseG1Unverified(state, sha) }
        : evidence;
    },
    writeEnabled: () => env.ENABLE_WRITE_TOOLS,
    runWrite: async (command) => runGuardedCommand('s1', command, {
      intent: 'github_oidc_s1_deploy_start',
      timeoutMs: 15_000,
      maxOutputBytes: 8_192
    }),
    runRead: async (command) => runReadOnlyCommand('s1', command, 15_000, 8_192)
  }));
  app.use(createGithubReadonlyEvidenceRouter({
    verifyOidc: verifyGithubReadonlyEvidenceOidcToken,
    runRead: async (target, command) => (
      runReadOnlyCommand(target, command, 15_000, 32_768)
    ),
    runRegistryRead: async () => (
      projectGitRegistryReadinessEvidence(await readGitRegistryProjectEvidence())
    ),
    runOperationalRead: async (probe) => {
      if (probe === 'mcp_oauth_consent_provenance') {
        return getOauthConsentProvenanceEvidence();
      }
      if (!operationalMemoryConfig.enabled) {
        return JSON.stringify({
          schemaVersion: 1,
          operationalMemoryEnabled: false,
          probe,
          reasonCode: 'OPERATIONAL_MEMORY_DISABLED'
        });
      }

      const operational = getGovernedSessionToolDependencies();
      if (probe === 'mcp_governed_tasks') {
        return JSON.stringify({
          schemaVersion: 1,
          operationalMemoryEnabled: true,
          authority: 'Governed Task Queue',
          ...(await getGovernedTaskToolDependencies().queue.readCollisionState())
        });
      }
      if (probe === 'mcp_governed_sessions') {
        return JSON.stringify({
          schemaVersion: 1,
          operationalMemoryEnabled: true,
          authority: 'Governed Session',
          ...(await operational.sessions.readCollisionState())
        });
      }
      return JSON.stringify({
        schemaVersion: 1,
        operationalMemoryEnabled: true,
        authority: 'Governed Lock Service',
        ...(await operational.locks.readCollisionState())
      });
    }
  }));
  app.use(createGithubRepositorySshCaBootstrapRouter({
    verifyOidc: verifyGithubRepositorySshCaBootstrapOidcToken,
    writeEnabled: () => env.ENABLE_WRITE_TOOLS,
    runWrite: async (command) => runGuardedCommand('s1', command, {
      intent: 'github_oidc_repository_ssh_ca_bootstrap',
      timeoutMs: 60_000,
      maxOutputBytes: 8_192
    })
  }));
  app.use(createGithubRepositorySshAccessRouter({
    verifyOidc: verifyGithubRepositorySshOidcToken,
    signCertificate: signRepositorySshCertificate
  }));
  app.use(createStablecoinFastForwardRouter({
    verifyOidc: verifyGithubStablecoinFastForwardOidcToken,
    writeEnabled: () => env.ENABLE_WRITE_TOOLS,
    runWrite: async (command) => runGuardedCommand('s2', command, {
      intent: 'github_oidc_stablecoin_fast_forward',
      timeoutMs: 120_000,
      maxOutputBytes: 32_768
    })
  }));
  app.use(createCugJourneyGuideRouter());
  app.use(createAdmissionsRouter(requireWebLogin, cugEnabled));
  app.use(createCugRouter(cugAdmission, cugOrigin(), cugEnabled));
  app.use(createCugWebhookRouter({
    enabled: () => env.MCP_CUG_WEBHOOK_ENABLED,
    pilotInstallationId: () => env.MCP_CUG_WEBHOOK_PILOT_INSTALLATION_ID,
    readSecret: () => readCugWebhookSecret('/app/secrets/cug-webhook-secret'),
    record: createCugWebhookReceiptStore('/app/data/cug-webhook-receipts')
  }));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: false, limit: '64kb' }));
  app.use(createInfrastructureLifecycleRouter(requireWebLogin));
  app.use(createCockpitRouter({
    requireWebLogin,
    getInventory: async () => {
      try {
        const service = (await import('./tools/currentState.js')).getCurrentStateService();
        const inventory = await service.getInventory({
          transportSessionId: 'cockpit-web',
          identity: { principalId: null, clientId: 'cockpit-web', assurance: 'declared_only' as const }
        });
        const raw = inventory as Record<string, unknown>;
        const sessions = Array.isArray(raw.sessions) ? raw.sessions : [];
        const wq = (raw.workQueue && typeof raw.workQueue === 'object') ? raw.workQueue as Record<string, unknown> : {};
        const tasks = Array.isArray(wq.tasks) ? wq.tasks : [];
        const cockpit: import('./web/cockpitShell.js').CockpitInventory = {
          ...(inventory as import('./web/cockpitShell.js').CockpitInventory),
          sessionEntries: sessions.slice(0, 50).map((s: Record<string, unknown>) => ({
            sessionId: String(s.governedSessionId ?? s.sessionId ?? ''),
            state: String(s.status ?? s.state ?? 'UNKNOWN'),
            agentId: String(s.agentIdentity ?? s.agentId ?? ''),
            openedAt: String(s.openedAt ?? s.createdAt ?? ''),
            lastHeartbeat: String(s.lastHeartbeatAt ?? s.lastHeartbeat ?? '')
          })),
          taskEntries: tasks.slice(0, 50).map((t: Record<string, unknown>) => ({
            taskId: String(t.taskId ?? ''),
            status: String(t.status ?? 'UNKNOWN'),
            title: String(t.title ?? t.description ?? ''),
            assignee: String(t.ownerGovernedSessionId ?? t.assignee ?? '')
          })),
          lockEntries: [],
          nextWork: raw.nextWork as import('./web/cockpitShell.js').CockpitInventory['nextWork'] ?? undefined,
          currentTask: raw.currentTask as import('./web/cockpitShell.js').CockpitInventory['currentTask'] ?? null,
          firstExecutableTask: raw.firstExecutableTask as import('./web/cockpitShell.js').CockpitInventory['firstExecutableTask'] ?? null,
          capabilityGroups: Array.isArray(raw.capabilityGroups) && raw.capabilityGroups.length
            ? raw.capabilityGroups as import('./web/cockpitShell.js').CockpitInventory['capabilityGroups']
            : (() => {
              try {
                const { projectCapabilityGroups } = require('./currentState/capabilityGroups.js') as typeof import('./currentState/capabilityGroups.js');
                const { getCurrentToolCatalog } = require('./currentState/toolCatalog.js') as typeof import('./currentState/toolCatalog.js');
                const catalog = getCurrentToolCatalog();
                return projectCapabilityGroups(catalog.tools.map(t => t.name));
              } catch { return undefined; }
            })(),
          traceEvidence: raw.traceEvidence && typeof raw.traceEvidence === 'object' ? raw.traceEvidence as import('./web/cockpitShell.js').CockpitInventory['traceEvidence'] : undefined,
          iam: raw.iam && typeof raw.iam === 'object' ? raw.iam as import('./web/cockpitIam.js').IamInventory : undefined,
          infra: raw.infra && typeof raw.infra === 'object' ? raw.infra as import('./web/cockpitInfra.js').InfraInventory : undefined,
          prCi: raw.prCi && typeof raw.prCi === 'object' ? raw.prCi as import('./web/cockpitPrCi.js').PrCiInventory : undefined,
          projectReality: raw.projectReality && typeof raw.projectReality === 'object' ? raw.projectReality as import('./web/cockpitProjectReality.js').ProjectRealityInventory : undefined,
          deployments: raw.deployments && typeof raw.deployments === 'object' ? raw.deployments as import('./web/cockpitDeployments.js').DeploymentInventory : undefined
        };
        return cockpit;
      } catch {
        return null;
      }
    }
  }));

  registerOauthRoutes(app, {
    isAuthenticated: isOAuthWebAuthenticated,
    authenticatedSubject: oauthAuthenticatedSubject
  });

  // IAM-17 L07 CAP67/68: credential registry route — read-only, server-scoped, rate-limited.
  {
    let cachedRegistry:{access:IamRegistryReadProjection['access'];lifecycle:IamRegistryReadProjection['lifecycle'];
      permissionEvidence:IamRegistryReadProjection['permissionEvidence'];scopes:IamRegistryReadScope[];at:number}|null=null;
    const TTL=60_000;
    async function loadRegistry(){
      const now=Date.now();
      if(cachedRegistry&&now-cachedRegistry.at<TTL) return cachedRegistry;
      const [registry,declarations]=await Promise.all([readGitRegistry(),loadDurableGithubCredentialDeclarationsProjection()]);
      const targets=planIamS2RegistryTargets(registry,declarations);
      const r=await loadDurableGithubCredentialRegistryProjection({},undefined,targets);
      const scopes=selectIamS2RegistryScopes(targets,r.access,r.resourceInventory);
      cachedRegistry={access:r.access,lifecycle:r.lifecycle,permissionEvidence:r.permissionEvidence??null,scopes,at:now};
      return cachedRegistry;
    }
    app.use(createIamCredentialRegistryRouter(
      {limitRead:createWebRateLimit('iam-registry-read',10),requireLogin:requireWebLogin},
      async()=>(await loadRegistry()).scopes[0]??null,
      async()=>{const r=await loadRegistry();return{access:r.access,lifecycle:r.lifecycle,permissionEvidence:r.permissionEvidence};},
      undefined,undefined,async()=>(await loadRegistry()).scopes
    ));
  }

  // F.2 (TB-W3-F-03): project runtime provisioning under the E3 consent, behind the web login.
  const projectRuntimeProvisioning = createProjectRuntimeExecutionDependencies({
    writeEnabled: () => env.ENABLE_WRITE_TOOLS,
    readServerMap: () => readServerMapConfiguration(),
    readRegistry: () => readGitRegistryProjectEvidence(),
    runReadOnly: (command) => runReadOnlyCommand('s1', command),
    runGuarded: (command, options) => runGuardedCommand('s1', command, options),
    downloadArchive: downloadGithubArchiveWithServerCredential,
    githubRequest: (endpoint) => githubJsonRequestWithServerCredential(endpoint),
    // UAC: the work claimed or locked by agents is re-read before any provisioning write.
    readCoordination: async () => {
      if (!operationalMemoryConfig.enabled) return null;
      const [taskDocument, locks] = await Promise.all([
        getGovernedTaskToolDependencies().queue.listVisibleTasks(),
        getGovernedSessionToolDependencies().locks.listActiveLocks()
      ]);
      return {
        complete: true,
        tasks: taskDocument.tasks
          .filter((task) => isActiveGovernedTaskStatus(task.status))
          .map((task) => ({ taskId: task.taskId, resourceScopes: task.resourceScopes })),
        locks: locks.map((lock) => ({ scope: lock.scope, projectId: lock.targetScope?.projectId ?? null }))
      };
    }
  });
  app.use(createProjectRuntimeProvisioningRouter({
    requireLogin: requireWebLogin,
    consentSession: webConsentBinding,
    isSameOrigin: isSameOriginSubmission,
    issueTicket: issueWebConsentTicket,
    verifyTicket: verifyWebConsentTicket,
    listTargets: projectRuntimeProvisioning.listTargets,
    preview: projectRuntimeProvisioning.preview,
    execute: (input) => executeProjectRuntimeProvisioning(input, projectRuntimeProvisioning)
  }));

  // B3j: enable REAL Plesk admission through existing authorities when verified.
  // Server-controlled release settings are mandatory; missing or invalid
  // proof never turns an owner instruction into an implicit SSH privilege.
  const pleskReleaseConfiguration=()=>{
    const pr=Number(process.env.MCP_PLESK_RELEASE_PR_NUMBER);
    const head=process.env.MCP_PLESK_RELEASE_HEAD_SHA??'';
    return Number.isSafeInteger(pr)&&pr>0
      &&/^[a-f0-9]{40}$/.test(head)?{pr,head}:null;
  };
  const trustedPleskRelease=async(expectedDeployedSha:string)=>{
    const configured=pleskReleaseConfiguration();
    if(!configured)return null;
    const {observeGithubReviewAndCiUsingExistingCredential}=await import(
      './github/observeGithubReviewAndCi.js'
    );
    const observed=await observeGithubReviewAndCiUsingExistingCredential({
      repository:'Patricked-code/MCP',
      pullRequestNumber:configured.pr,
      expectedHeadSha:configured.head,
      expectedDeployedSha,
      expectedWorkflow:'MCP CI'
    });
    return observed.attestation;
  };
  type VerifiedPleskRequest=Readonly<{
    verified:PleskVerifiedMcpAuthorityProof;
    evidence:PleskGovernedReleaseEvidence;
  }>;
  const pleskExecutionBridge=createPleskGovernedWebExecutionBridge<VerifiedPleskRequest>({
    prepare:async(input,context)=>{
      const configured=pleskReleaseConfiguration();
      if(!configured||!isValidWebSession(webConsentBinding(context.req))
        ||!env.ENABLE_WRITE_TOOLS||!env.MCP_PLESK_PROVISIONING_ENABLED
        ||!parseAllowedPleskParents(env.MCP_PLESK_ALLOWED_PARENTS)[input.serverId]
          ?.includes(input.parentDomain))return null;
      const linked=pairing.redeem({
        proof:context.pairingProof,
        target:{
          serverId:input.serverId,parentDomain:input.parentDomain,
          label:input.label,documentRoot:input.documentRoot
        },
        webSessionBinding:webConsentBinding(context.req)
      });
      if(!linked)return null;
      const {inspectPleskHttpToMcpAdmissionFromRuntime}=await import(
        './provisioning/pleskHttpToMcpAdmission.js'
      );
      let verified:PleskVerifiedMcpAuthorityProof|null=null;
      const observation=await inspectPleskHttpToMcpAdmissionFromRuntime({
        target:{
          serverId:input.serverId,parentDomain:input.parentDomain,
          label:input.label,documentRoot:input.documentRoot
        },
        webSessionBinding:webConsentBinding(context.req),
        consentTicket:context.consentTicket,
        confirmFqdn:input.label+'.'+input.parentDomain,
        explicitConsent:'CREATE_SUBDOMAIN',
        sameOrigin:isSameOriginSubmission(context.req),
        oauthAuthorization:linked.oauthAuthorization,
        trustedMcpTransport:linked.transport
      },proof=>{verified=proof;});
      if(observation.status!=='READ_ONLY_PROOFS_OBSERVED'||!verified)return null;
      const verifiedProof=verified as PleskVerifiedMcpAuthorityProof;
      const {consent,candidate,transportLink,authority}=verifiedProof;
      const evidence:PleskGovernedReleaseEvidence={
        at:new Date().toISOString(),
        mcpRepository:'Patricked-code/MCP',
        pullRequestNumber:configured.pr,
        proposedHeadSha:configured.head,
        scope:consent.targetScope!,
        principalId:consent.principalId!,
        taskId:candidate.taskId!,
        sessionId:candidate.sessionId!,
        sha:candidate.expectedHeadSha!,
        signedConsent:consent,
        ownedCandidate:candidate,
        transportBinding:transportLink,
        runtimeAuthority:authority.snapshot
      };
      return {verified:verifiedProof,evidence};
    },
    consume:async(proof,signed)=>{
      const {consumeGovernedPleskE3ForExistingRoute}=await import(
        './provisioning/pleskE3GovernedConsumption.js'
      );
      const e=proof.evidence;
      const result=await consumeGovernedPleskE3ForExistingRoute(e,{
        ticket:signed.ticket,binding:signed.binding,
        scope:e.scope,principalId:e.principalId,
        governedSessionId:e.sessionId,taskId:e.taskId
      },{
        receiptDirectory:process.env.MCP_PLESK_E3_RECEIPT_DIR
          ??'/app/data/plesk-e3-consumed',
        now:()=>Date.now(),
        verifyTicket:(purpose,ticket,binding,at)=>
          verifyWebConsentTicket(purpose,ticket,binding,at),
        readTrustedReleaseAttestation:()=>trustedPleskRelease(e.sha)
      });
      return result.status==='E3_CONSUMED_PENDING_RUNTIME_GATE'
        &&result.reason==='RECEIPT_CONSUMED';
    },
    execute:async(proof,input)=>{
      const {readExistingPleskAuthorityFromRuntime}=await import(
        './provisioning/existingPleskAuthorityReader.js'
      );
      const {executeGovernedPleskSubdomainOnExistingSsh}=await import(
        './provisioning/governedPleskSubdomainExecutor.js'
      );
      const e=proof.evidence;
      const request={
        target:input,
        policy:{
          enabled:env.ENABLE_WRITE_TOOLS&&env.MCP_PLESK_PROVISIONING_ENABLED,
          allowedParents:parseAllowedPleskParents(env.MCP_PLESK_ALLOWED_PARENTS)
        },
        expectedTaskId:e.taskId,expectedSessionId:e.sessionId,
        expectedPrincipalId:e.principalId,expectedHeadSha:e.sha,
        now:new Date().toISOString()
      };
      // Always re-observe the real runtime authority, Github release state
      // and root/Plesk CLI availability at the guarded write boundary.
      const readAuthority=async()=>{
        const inspected=await readExistingPleskAuthorityFromRuntime({
          ...request,now:new Date().toISOString()
        },proof.verified.transport);
        const snapshot=inspected.snapshot;
        if(inspected.blockers.length!==1
          ||inspected.blockers[0]!=='E3_AND_CI_ATTESTATION_UNAVAILABLE'
          ||snapshot.source!=='EXISTING_GOVERNED_RUNTIME')return snapshot;
        const [review,user,plesk]=await Promise.all([
          trustedPleskRelease(e.sha),
          runReadOnlyCommand(input.serverId,'id -u',5_000,128),
          runReadOnlyCommand(input.serverId,'plesk version',5_000,1_024)
        ]);
        // GitHub/SSH probes above are asynchronous. Re-read the real task,
        // owned session, bootstrap receipt, lock and Live State after those
        // calls, and bind the receipt to the earlier signed E3 admission.
        // The executor repeats this check immediately before guarded write.
        const atBoundary=await readExistingPleskAuthorityFromRuntime({
          ...request,now:new Date().toISOString()
        },proof.verified.transport);
        const latest=atBoundary.snapshot;
        if(atBoundary.blockers.length!==1
          ||atBoundary.blockers[0]!=='E3_AND_CI_ATTESTATION_UNAVAILABLE'
          ||latest.source!=='EXISTING_GOVERNED_RUNTIME'
          ||latest.bootstrapReceiptId!==snapshot.bootstrapReceiptId
          ||latest.bootstrapReceiptId!==e.runtimeAuthority.bootstrapReceiptId
          ||latest.sessionRevision!==snapshot.sessionRevision
          ||latest.sessionRevision!==e.runtimeAuthority.sessionRevision){
          return latest;
        }
        const releaseOk=review?.source==='SERVER_VALIDATED_GITHUB_API'
          &&review.repository==='Patricked-code/MCP'
          &&review.pr===e.pullRequestNumber
          &&review.headSha===e.proposedHeadSha
          &&review.approvalHeadSha===e.proposedHeadSha
          &&review.independentReviewApproved===true
          &&review.workflowConcludedSuccess===true
          &&Date.parse(review.at)<=Date.now()
          &&Date.now()-Date.parse(review.at)<=300_000;
        if(!releaseOk||user.code!==0||user.stdout.trim()!=='0'
          ||plesk.code!==0)return latest;
        return {...latest,consent:'CREATE_SUBDOMAIN' as const,
          reviewAndCiApproved:true};
      };
      return executeGovernedPleskSubdomainOnExistingSsh(request,readAuthority);
    }
  });
  app.use(createPleskSubdomainRouter({
    requireLogin:requireWebLogin,
    session:webConsentBinding,
    sameOrigin:isSameOriginSubmission,
    issueTicket:issueWebConsentTicket,
    verifyTicket:verifyWebConsentTicket,
    policy:()=>({
      enabled:env.MCP_PLESK_PROVISIONING_ENABLED,
      allowedParents:parseAllowedPleskParents(env.MCP_PLESK_ALLOWED_PARENTS)
    }),
    writeEnabled:()=>env.ENABLE_WRITE_TOOLS&&env.MCP_PLESK_PROVISIONING_ENABLED,
    requireMcpPairing:true,
    ...pleskExecutionBridge,
    // Direct generic guarded SSH is never a fallback for OAuth-paired writes.
    io:{
      readonly:async(serverId,command)=>runReadOnlyCommand(serverId,command),
      guarded:async()=>({code:1,stdout:'',stderr:''})
    }
  }));

  // S1 isolated GRT archive pilot: this is NOT a public git tree or a second runtime.
  // Reuses the authenticated E3 operator session; opt-in storage only under /app/data.
  app.use(createGovernPilotRouter({
    requireLogin: requireWebLogin,
    session: webConsentBinding,
    sameOrigin: isSameOriginSubmission,
    issueTicket: issueWebConsentTicket,
    verifyTicket: verifyWebConsentTicket,
    enabled: () => env.MCP_GOUVERN_PILOT_ENABLED,
    writeEnabled: () => env.ENABLE_WRITE_TOOLS,
    // Fail closed until the existing session/claim/lock gate attests this new scope.
    authorizeRuntimeWrite: async () => false,
    read: () => readGovernPilot(GOUVERN_RUNTIME_ROOT),
    stage: () => stageGovernPilot(
      {root:GOUVERN_RUNTIME_ROOT,approved:true,revision:GOUVERN_SHA},
      async (request) => {
        const entries = [
          env.MCP_GRT_GITHUB_APP_ID,
          env.MCP_GRT_GITHUB_INSTALLATION_ID,
          env.MCP_GRT_GITHUB_APP_KEY_FILE
        ];
        const app = entries.every((entry) => entry === '') ? null : {
          appId: env.MCP_GRT_GITHUB_APP_ID,
          installationId: Number(env.MCP_GRT_GITHUB_INSTALLATION_ID),
          privateKeyFile: env.MCP_GRT_GITHUB_APP_KEY_FILE
        };
        return downloadGovernPilotArchive(request, app, {
          legacy: downloadGithubArchiveWithServerCredential,
          mint: async (input) => {
            const file = env.MCP_GRT_GITHUB_APP_KEY_FILE;
            if (!file.startsWith('/app/secrets/')) {
              throw new Error('GITHUB_APP_KEY_SCOPE_INVALID');
            }
            const info = await stat(file);
            if (!info.isFile() || (info.mode & 0o077) !== 0) {
              throw new Error('GITHUB_APP_KEY_PERMISSIONS_INVALID');
            }
            const issued = await mintGithubAppRepoToken({
              installation: {
                appId: input.appId,
                installationId: input.installationId,
                accountLogin: 'chainsolutions-wealthtech'
              },
              repository: input.repository,
              contentsPermission: 'read'
            }, {
              readPrivateKey: () => readFile(file,'utf8'),
              fetchImpl: fetch,
              now: () => new Date()
            });
            return issued.token;
          },
          download: async (input) => downloadGithubArchive({
            ...input,apiBase:'https://api.github.com'
          })
        });
      }
    )
  }));

  const syntheticProbeClock = getDefaultSyntheticProbeClock();
  app.get('/health', (_req, res) => {
    syntheticProbeClock.record('health_probe');
    res.json({
      ok: true,
      service: 'wealthtech_ssh_bridge',
      mode: env.ENABLE_WRITE_TOOLS ? 'read-only-plus-scoped-write' : 'read-only-first',
      writeToolsEnabled: env.ENABLE_WRITE_TOOLS,
      githubBootstrapped: env.MCP_GITHUB_BOOTSTRAPPED,
      githubOrg: env.GITHUB_ORG || null
    });
  });

  app.get('/', (_req, res) => {
    res.redirect('/dashboard');
  });

  registerWebLoginRoutes(app);

  app.get('/dashboard', requireWebLogin, async (_req, res) => {
    try {
      res.type('html').send(await renderDashboardPage());
    } catch (error) {
      logger.error({ error }, 'Erreur dashboard');
      res.status(500).type('text').send('Erreur dashboard MCP.');
    }
  });

  app.get('/git', requireWebLogin, async (req, res) => {
    try {
      const status = await getGithubConnectionStatus();
      const registry = await readGitRegistry();
      // E2: a completion link names the repository whose mapping is shown.
      const mapping = typeof req.query.repository === 'string'
        ? deriveRepositoryMappingCompletion(req.query.repository, await readGitRegistryProjectEvidence())
        : undefined;
      res.type('html').send(renderGitSettingsPage(status, registry, {
        ...(mapping ? { mapping } : {}),
        consentTicket: issueWebConsentTicket('github-connect', webConsentBinding(req))
      }));
    } catch (error) {
      logger.error({ error }, 'Erreur page /git');
      res.status(500).type('text').send('Erreur page paramétrage Git.');
    }
  });

  app.get('/git/status', requireWebLogin, async (_req, res) => {
    try {
      const status = await getGithubConnectionStatus();
      const registry = await readGitRegistry();
      res.json({ status, registry });
    } catch (error) {
      logger.error({ error }, 'Erreur /git/status');
      res.status(500).json({ error: 'git_status_failed' });
    }
  });

  app.post('/git/connect', requireWebLogin, async (req, res) => {
    try {
      // E3: explicit consent, decided before any GitHub call or write.
      const consent = decideConnectConsent({
        sameOrigin: isSameOriginSubmission(req),
        ticketValid: verifyWebConsentTicket('github-connect', req.body.consent_ticket, webConsentBinding(req)),
        credentialConsent: req.body.consent_credential,
        discoveryConsent: req.body.consent_discovery
      });
      if (!consent.allowed) {
        res.status(403).type('text').send(`Consentement explicite requis (${consent.reasonCode}) : aucune donnée n’a été modifiée.`);
        return;
      }

      const token = typeof req.body.token === 'string' ? req.body.token.trim() : '';
      const org = typeof req.body.org === 'string' ? req.body.org.trim() : env.GITHUB_ORG;
      const mode = typeof req.body.mode === 'string' ? req.body.mode : 'read';

      if (!token) {
        res.status(400).type('text').send('Token GitHub manquant.');
        return;
      }

      const validation = await validateGithubToken(token, org);
      if (!validation.connected) {
        res.status(400).type('text').send(`Token refusé: ${validation.error ?? 'connexion GitHub impossible'}`);
        return;
      }

      await saveGithubToken(token);
      await recordGithubConnection(validation, mode, 'mcp-web:/git/connect', {
        consent: { credential: true, discovery: consent.discover }
      });
      logger.info({ org, login: validation.login, mode }, 'Token GitHub MCP connecté depuis la page /git');
      res.redirect('/git');
    } catch (error) {
      logger.error({ error }, 'Erreur Git connect');
      res.status(500).type('text').send('Erreur pendant la connexion Git.');
    }
  });

  app.get('/github/status', requireWebLogin, async (_req, res) => {
    try {
      res.json(await getGithubConnectionStatus());
    } catch (error) {
      logger.error({ error }, 'Erreur GitHub status');
      res.status(500).json({ error: 'github_status_failed' });
    }
  });

  app.get('/github', requireWebLogin, async (req, res) => {
    try {
      const status = await getGithubConnectionStatus();
      res.type('html').send(addGithubNav(renderGithubConnectionPage(status, {
        consentTicket: issueWebConsentTicket('github-connect', webConsentBinding(req))
      })));
    } catch (error) {
      logger.error({ error }, 'Erreur GitHub page');
      res.status(500).type('text').send('Erreur GitHub page');
    }
  });

  app.get('/github/:account', requireWebLogin, async (req, res) => {
    try {
      const account = normalizeAccountParam(String(req.params.account ?? ''));
      if (!account) {
        res.status(400).type('text').send('Compte GitHub invalide.');
        return;
      }

      const status = await getGithubConnectionStatus();
      res.type('html').send(renderAccountPage(account, renderGithubConnectionPage(status, {
        consentTicket: issueWebConsentTicket('github-connect', webConsentBinding(req))
      })));
    } catch (error) {
      logger.error({ error }, 'Erreur GitHub account page');
      res.status(500).type('text').send('Erreur page compte GitHub.');
    }
  });

  app.post('/github/connect', requireWebLogin, async (req, res) => {
    try {
      // E3: explicit consent, decided before any GitHub call or write.
      const consent = decideConnectConsent({
        sameOrigin: isSameOriginSubmission(req),
        ticketValid: verifyWebConsentTicket('github-connect', req.body.consent_ticket, webConsentBinding(req)),
        credentialConsent: req.body.consent_credential,
        discoveryConsent: req.body.consent_discovery
      });
      if (!consent.allowed) {
        res.status(403).type('text').send(`Consentement explicite requis (${consent.reasonCode}) : aucune donnée n’a été modifiée.`);
        return;
      }

      const token = typeof req.body.token === 'string' ? req.body.token.trim() : '';
      const org = typeof req.body.org === 'string' ? req.body.org.trim() : env.GITHUB_ORG;
      const mode = typeof req.body.mode === 'string' ? req.body.mode : 'read';

      if (!token) {
        res.status(400).type('text').send('Token GitHub manquant.');
        return;
      }

      const validation = await validateGithubToken(token, org);
      if (!validation.connected) {
        res.status(400).type('text').send(`Token refusé: ${validation.error ?? 'connexion GitHub impossible'}`);
        return;
      }

      await saveGithubToken(token);
      await recordGithubConnection(validation, mode, 'mcp-web:/github/connect', {
        consent: { credential: true, discovery: consent.discover }
      });
      logger.info({ org, login: validation.login, mode }, 'Token GitHub MCP connecté depuis la page /github');
      res.redirect(`/github/${encodeURIComponent(validation.login ?? org ?? 'github')}`);
    } catch (error) {
      logger.error({ error }, 'Erreur GitHub connect');
      res.status(500).type('text').send('Erreur pendant la connexion GitHub.');
    }
  });

  app.use('/mcp', requireBearerToken);

  // G1 Client Presence: only OAuth-authenticated MCP traffic is journaled as a
  // real client observation; it never blocks or fails the request.
  const clientObservationRecorder = operationalMemoryConfig.enabled
    ? getDefaultClientObservationRecorder(getDefaultOperationalEventJournal({
        filePath: operationalMemoryConfig.eventJournalPath,
        maxBytes: operationalMemoryConfig.eventMaxBytes,
        archives: operationalMemoryConfig.eventArchives
      }))
    : null;
  app.use('/mcp', (req, _res, next) => {
    if (clientObservationRecorder) {
      const authInfo = (req as express.Request & {
        auth?: import('@modelcontextprotocol/sdk/server/auth/types.js').AuthInfo;
      }).auth;
      void clientObservationRecorder.observe(authInfo);
    }
    next();
  });

  // Bound live transport instances; governed work sessions remain independent.
  const transportHistory = operationalMemoryConfig.enabled
    ? createTransportHistory(operationalMemoryConfig.transportHistoryPath) : undefined;
  const historySink = transportHistory ? createTransportHistorySink(event => transportHistory.append(event), operationalMemoryConfig.transportHistoryQueueCapacity) : undefined;
  const transports = new HttpHostTransportRegistry(env.MCP_HTTP_TRANSPORT_CAPACITY, event => {
    if (historySink) void historySink.enqueue(event).catch(() => {
      logger.error({ reasonCode: 'transport_history_write_failed', history: historySink.snapshot() },
        'Transport history observation not confirmed');
    });
  });

  app.post('/mcp', async (req, res) => {
    // Recheck after body parsing and authentication on already-open sockets.
    if (stopping) {
      res.status(503).json({ error: 'server_shutting_down' });
      return;
    }
    createTransportServer.activity.trackResponse(res);
    let releaseReservation: (() => void) | undefined;
    let initializingTransport: StreamableHTTPServerTransport | undefined;
    try {
      const sessionId = req.header('mcp-session-id') ?? undefined;
      let transport: StreamableHTTPServerTransport;

      const existingTransport = sessionId ? transports.get(sessionId) : undefined;
      if (existingTransport) {
        transport = existingTransport;
      } else if (!sessionId && isInitializeRequest(req.body)) {
        releaseReservation = transports.reserve();
        if (!releaseReservation) {
          res.status(503).json({ error: 'transport_capacity_reached' });
          return;
        }
        transport = new StreamableHTTPServerTransport({
          sessionIdGenerator: () => randomUUID(),
          onsessioninitialized: (newSessionId: string) => {
            transports.register(newSessionId, transport);
            releaseReservation?.();
            // OAuth authenticates the caller, but never selects a governed work session.
            // A client must explicitly call mcp_open_governed_session or
            // mcp_resume_governed_session to bind this transport.
            logger.info({ reasonCode: 'mcp_transport_initialized_unbound' }, 'Transport MCP initialisé sans session gouvernée');
          }
        });

        initializingTransport = transport;
        transport.onclose = () => {
          if (transport.sessionId && transports.remove(transport.sessionId, transport)) {
            if (operationalMemoryConfig.enabled) {
              getGovernedSessionToolDependencies().sessions.unbindTransport(transport.sessionId);
            }
          }
        };

        const mcpServer = createTransportServer();
        await mcpServer.connect(transport);
      } else {
        res.status(400).json({ error: 'Invalid or missing MCP session' });
        return;
      }

      await transport.handleRequest(req, res, req.body);
      if (initializingTransport && !initializingTransport.sessionId) await initializingTransport.close();
    } catch (error) {
      if (initializingTransport) {
        try { await initializingTransport.close(); } catch (closeError) { logger.error({ error: closeError }, 'Erreur fermeture transport MCP'); }
      }
      logger.error({ error }, 'Erreur MCP POST');
      if (!res.headersSent) {
        res.status(500).json({ error: 'internal_server_error' });
      }
    } finally {
      releaseReservation?.();
    }
  });

  const handleSessionRequest = async (req: express.Request, res: express.Response) => {
    const sessionId = req.header('mcp-session-id') ?? undefined;

    const transport = sessionId ? transports.get(sessionId) : undefined;
    if (!transport) {
      res.status(400).json({ error: 'Invalid or missing MCP session' });
      return;
    }

    await transport.handleRequest(req, res);
  };

  app.get('/mcp', handleSessionRequest);
  app.delete('/mcp', handleSessionRequest);

  const listenHost = '0.0.0.0';
  const listener = options.onLoopbackListening
    ? app.listen(0, '127.0.0.1')
    : app.listen(env.PORT, listenHost);
  listener.once('listening', () => {
    const address = listener.address();
    if (options.onLoopbackListening && address && typeof address !== 'string') {
      options.onLoopbackListening(address.port);
      return;
    }
    logger.info({ port: env.PORT, host: listenHost, writeToolsEnabled: env.ENABLE_WRITE_TOOLS }, 'wealthtech_ssh_bridge démarré');
  });
  const maintenance = startGovernedOperationalMemoryMaintenance();
  let historyFailuresAtSignal = 0;
  const shutdown = createGracefulShutdown({
    timeoutMs: 15000,
    quiesce: [
      () => new Promise<void>((resolve, reject) => {
        listener.close(error => error ? reject(error) : resolve());
      }),
      // Let accepted calls finish before closing the SDK streams. The listener
      // drains in parallel so persistent GETs cannot deadlock the shutdown.
      async () => {
        await createTransportServer.activity.drain();
        await transports.closeAll();
      },
      () => maintenance?.stop(),
      () => options.stopBackground?.()
    ],
    drain: [
      async () => {
        if (!historySink) return;
        await historySink.close();
        const history = historySink.snapshot();
        logger.info({ reasonCode: 'transport_history_drained', history }, 'Transport history drain complete');
        if (history.unconfirmed > historyFailuresAtSignal) throw new Error('TRANSPORT_HISTORY_DRAIN_FAILED');
      },
      () => options.drainBackground?.()
    ]
  });
  const requestShutdown = () => {
    if (stopping) return;
    stopping = true;
    historyFailuresAtSignal = historySink?.snapshot().unconfirmed ?? 0;
    void shutdown().then(result => {
      if (result === 'timeout') {
        logger.error({ reasonCode: 'http_shutdown_timeout', history: historySink?.snapshot() }, 'MCP shutdown deadline exceeded');
      } else if (result === 'failed') {
        logger.error({ reasonCode: 'http_shutdown_failed' }, 'MCP shutdown failed');
      }
      process.exit(result === 'closed' ? 0 : 1);
    });
  };
  // Repeated signals share the same deadline rather than interrupting a drain.
  process.on('SIGTERM', requestShutdown);
  process.on('SIGINT', requestShutdown);
}
