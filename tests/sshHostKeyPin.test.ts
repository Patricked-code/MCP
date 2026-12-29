import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { makeSshHostKeyVerifier } from '../src/ssh/hostKeyPin.js';

test('SSH host pin accepts only the independently pinned raw host key', () => {
  const key = Buffer.from('public-test-key');
  const pin = 'SHA256:' + createHash('sha256').update(key).digest('base64').replace(/=+$/, '');
  const verify = makeSshHostKeyVerifier(pin);
  assert.equal(verify(key), true);
  assert.equal(verify(Buffer.from('different-public-key')), false);
  assert.equal(verify(Buffer.alloc(0)), false);
});
test('SSH host pin rejects malformed, noncanonical and absent pins', () => {
  for (const pin of ['', 'SHA256:abc', 'SHA256:' + 'A'.repeat(42) + 'B', 'SHA256:' + 'A'.repeat(43) + '='])
    assert.throws(() => makeSshHostKeyVerifier(pin), /SSH_HOST_KEY_PIN_INVALID/);
});
