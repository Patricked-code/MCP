import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// ARG and LABEL values enter the cache key of every later step. Declared first, the Git
// revision made each governed deploy store a new dependency layer on S1.
test('the Git revision is declared after every filesystem step, so deployments share their layers', async () => {
  const lines = (await readFile('Dockerfile', 'utf8')).split(/\r?\n/);
  const revision = lines.findIndex((line) => /^ARG\s+GIT_REVISION\b/.test(line));
  const label = lines.findIndex((line) => /^LABEL\s+org\.opencontainers\.image\.revision=/.test(line));
  const lastFilesystemStep = lines.reduce((last, line, index) => /^(RUN|COPY|ADD)\s/.test(line) ? index : last, -1);
  assert.ok(lastFilesystemStep >= 0, 'filesystem steps found');
  assert.ok(revision > lastFilesystemStep, 'ARG GIT_REVISION follows the last RUN/COPY/ADD');
  assert.ok(label > revision, 'the revision label is still set, from the declared ARG');
});

test('dependencies are installed before the sources are copied', async () => {
  const text = await readFile('Dockerfile', 'utf8');
  const install = text.indexOf('RUN npm install');
  assert.ok(install > text.indexOf('COPY package*.json'), 'manifests come first');
  assert.ok(install < text.indexOf('COPY src '), 'sources come after');
});
