import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { buildS1DeployWorkerScript, parseS1DeployAttestation } from '../src/deploy/s1Deploy.js';

const SHA = 'b'.repeat(40);
const PREVIOUS_SHA = 'a'.repeat(40);
const JOB_ID = `mcp-s1-31317000000-${SHA.slice(0, 12)}`;
const PREVIOUS_IMAGE = `sha256:${'1'.repeat(64)}`;
const NEW_IMAGE = `sha256:${'2'.repeat(64)}`;
const GIB = 1024 ** 3;

/** Runs the real worker in a temporary root; only docker, git, curl, df and sleep are replaced. */
function runWorker(options: {
  availableBytes: string; healthCode?: string; inodes?: string; dfExit?: number;
  dockerRoot?: string; previousImage?: string; restoredImage?: string;
}) {
  const root = mkdtempSync(join(tmpdir(), 'mcp-s1-worker-'));
  const bin = join(root, 'bin');
  const app = join(root, 'app');
  const deploy = join(root, 'deploy');
  for (const dir of [bin, app, deploy]) mkdirSync(dir);
  const stub = (name: string, body: string) => {
    writeFileSync(join(bin, name), `#!/bin/bash\necho "${name} $*" >> '${root}/calls.log'\n${body}\n`);
    chmodSync(join(bin, name), 0o755);
  };
  stub('docker', `case "$*" in
  *"{{.Image}}"*) if [ -f '${root}/started' ]; then echo '${NEW_IMAGE}'; elif [ -f '${root}/restored' ]; then echo '${options.restoredImage ?? PREVIOUS_IMAGE}'; else echo '${options.previousImage ?? PREVIOUS_IMAGE}'; fi ;;
  "info --format {{.DockerRootDir}}") echo '${options.dockerRoot ?? '/data/docker'}' ;;
  *"image.revision"*) echo '${SHA}' ;;
  "compose up"*) case "$MCP_IMAGE_REF" in *:deploy-*) touch '${root}/started' ;; *) rm -f '${root}/started'; touch '${root}/restored' ;; esac ;;
esac`);
  stub('git', `case "$*" in
  "branch --show-current") echo main ;;
  "remote get-url origin") echo 'git@github.com-mcp-patricked-ro:Patricked-code/MCP.git' ;;
  "remote get-url --push origin") echo 'disabled://mcp-s1-read-only' ;;
  "rev-parse FETCH_HEAD") echo '${SHA}' ;;
  "rev-parse HEAD") if [ -f '${root}/merged' ]; then echo '${SHA}'; else echo '${PREVIOUS_SHA}'; fi ;;
  "merge --ff-only"*) touch '${root}/merged' ;;
esac`);
  stub('curl', `case "$*" in *"/mcp"*) printf 401 ;; *"/health"*) if [ -f '${root}/started' ]; then printf '${options.healthCode ?? '200'}'; else printf 200; fi ;; *) printf 200 ;; esac`);
  // Three paths are measured; the middle one is the tightest.
  stub('df', `case "$*" in
  *iavail*) printf 'IFree\\n9000000\\n${options.inodes ?? '3000000'}\\n9000000\\n' ;;
  *) printf 'Avail\\n99999999999999\\n${options.availableBytes}\\n99999999999999\\n' ;;
esac
exit ${options.dfExit ?? 0}`);
  stub('sleep', '');
  try {
    const script = buildS1DeployWorkerScript(JOB_ID, SHA)
      .replaceAll('/opt/apps/wealthtech-mcp-ssh-bridge', app)
      .replaceAll('/opt/apps/wealthtech-mcp-deploy', deploy);
    const run = spawnSync('bash', ['-c', script], {
      encoding: 'utf8', timeout: 30_000, env: { ...process.env, PATH: `${bin}:${process.env.PATH}` }
    });
    const raw = readFileSync(join(deploy, 'jobs', JOB_ID, 'attestation.json'), 'utf8');
    return {
      code: run.status,
      calls: readFileSync(join(root, 'calls.log'), 'utf8'),
      merged: existsSync(join(root, 'merged')),
      attestation: parseS1DeployAttestation(raw, JOB_ID, SHA)
    };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test('AILM-01: a successful deployment attests the previous and the active image', () => {
  const run = runWorker({ availableBytes: String(20 * GIB) });
  assert.equal(run.code, 0);
  assert.equal(run.attestation.result, 'succeeded');
  assert.equal(run.attestation.previousImageId, PREVIOUS_IMAGE);
  assert.equal(run.attestation.runtimeImageId, NEW_IMAGE);
  assert.equal(run.attestation.availableBytesBeforeBuild, 20 * GIB);
});

test('AILM-01: after a rollback the attested active image is the restored one', () => {
  const run = runWorker({ availableBytes: String(20 * GIB), healthCode: '500' });
  assert.equal(run.code, 1);
  assert.equal(run.attestation.phase, 'health');
  assert.equal(run.attestation.rollbackStatus, 'succeeded');
  assert.equal(run.attestation.previousImageId, PREVIOUS_IMAGE);
  assert.equal(run.attestation.runtimeImageId, PREVIOUS_IMAGE);
});

test('AILM-01: too little free space stops before the checkout, the build and the restart', () => {
  const run = runWorker({ availableBytes: String(2 * GIB - 1) });
  assert.equal(run.code, 1);
  assert.equal(run.attestation.result, 'failed');
  assert.equal(run.attestation.phase, 'capacity');
  assert.equal(run.attestation.rollbackStatus, 'not_needed');
  assert.equal(run.attestation.availableBytesBeforeBuild, 2 * GIB - 1);
  assert.equal(run.merged, false);
  assert.doesNotMatch(run.calls, /docker compose|docker image tag/);
});

test('AILM-01: exactly the reserve is enough', () => {
  assert.equal(runWorker({ availableBytes: String(2 * GIB) }).code, 0);
});

test('AILM-01: an unreadable free space measure is refused, never assumed', () => {
  const run = runWorker({ availableBytes: 'unknown' });
  assert.equal(run.code, 1);
  assert.equal(run.attestation.phase, 'capacity');
  assert.equal(run.attestation.availableBytesBeforeBuild, null);
  assert.doesNotMatch(run.calls, /docker compose/);
});

test('AILM-01: the real Docker folder, the checkout and the job folder are all measured', () => {
  const run = runWorker({ availableBytes: String(20 * GIB) });
  assert.match(run.calls, /^df .*avail.* \/data\/docker \S+\/app \S+\/deploy$/m);
  assert.equal(run.attestation.availableInodesBeforeBuild, 3_000_000);
});

test('AILM-01: a failing df is refused even when it printed a usable figure', () => {
  const run = runWorker({ availableBytes: String(20 * GIB), dfExit: 1 });
  assert.equal(run.code, 1);
  assert.equal(run.attestation.phase, 'capacity');
  assert.equal(run.merged, false);
});

test('AILM-01: an unusable Docker folder is refused', () => {
  const run = runWorker({ availableBytes: String(20 * GIB), dockerRoot: 'relative' });
  assert.equal(run.attestation.phase, 'capacity');
  assert.equal(run.merged, false);
});

test('AILM-01: too few free inodes stop the deployment, exactly the reserve is enough', () => {
  const run = runWorker({ availableBytes: String(20 * GIB), inodes: '49999' });
  assert.equal(run.attestation.phase, 'capacity');
  assert.equal(run.attestation.availableInodesBeforeBuild, 49_999);
  assert.equal(run.merged, false);
  assert.equal(runWorker({ availableBytes: String(20 * GIB), inodes: '50000' }).code, 0);
});

test('AILM-01: an invalid previous image identity is refused before it is tagged for rollback', () => {
  const run = runWorker({ availableBytes: String(20 * GIB), previousImage: 'latest' });
  assert.equal(run.code, 1);
  assert.equal(run.attestation.phase, 'preflight');
  assert.equal(run.attestation.previousImageId, null);
  assert.doesNotMatch(run.calls, /docker image tag/);
});

test('AILM-01: a rollback that does not run the previous image is reported as failed', () => {
  const run = runWorker({ availableBytes: String(20 * GIB), healthCode: '500', restoredImage: NEW_IMAGE });
  assert.equal(run.attestation.rollbackStatus, 'failed');
  assert.equal(run.attestation.runtimeImageId, NEW_IMAGE);
});

test('AILM-01: attestations written before this field stay readable, malformed ones are refused', () => {
  const base = {
    schema_version: 2, attestation_id: `s1-deploy-${JOB_ID}`, job_id: JOB_ID, requested_sha: SHA,
    previous_git_sha: PREVIOUS_SHA, runtime_revision: SHA, result: 'succeeded', phase: 'attested',
    rollback_status: 'not_needed', health_ok: true, oauth_ok: true, mcp_auth_ok: true,
    admission_kind: 'workflow_dispatch_manual', ci_run_id: null, ci_head_sha: null, ci_conclusion: null,
    ended_at: '2026-12-31T00:26:40Z'
  };
  const parse = (extra: object) => parseS1DeployAttestation(JSON.stringify({ ...base, ...extra }), JOB_ID, SHA);
  const old = parse({});
  assert.equal(old.previousImageId, null);
  assert.equal(old.runtimeImageId, null);
  assert.equal(old.availableBytesBeforeBuild, null);
  assert.equal(old.availableInodesBeforeBuild, null);
  assert.throws(() => parse({ previous_image_id: 'latest' }), /deploy_attestation_previous_image_invalid/);
  assert.throws(() => parse({ runtime_image_id: 42 }), /deploy_attestation_runtime_image_invalid/);
  assert.throws(() => parse({ available_bytes_before_build: -1 }), /deploy_attestation_available_bytes_invalid/);
  assert.throws(() => parse({ available_inodes_before_build: 1.5 }), /deploy_attestation_available_inodes_invalid/);
});
