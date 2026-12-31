import { createHash, timingSafeEqual } from 'node:crypto';

// OpenSSH SHA256 fingerprint; the pin must be supplied by an independent,
// approved host authority. Never derive it from the SSH negotiation.
export function makeSshHostKeyVerifier(pin: string): (key: Buffer) => boolean {
  if (!/^SHA256:[A-Za-z0-9+/]{43}$/.test(pin)) throw new Error('SSH_HOST_KEY_PIN_INVALID');
  const expected = Buffer.from(pin.slice(7), 'base64');
  if (expected.length !== 32 || expected.toString('base64').replace(/=+$/, '') !== pin.slice(7))
    throw new Error('SSH_HOST_KEY_PIN_INVALID');
  return key => Buffer.isBuffer(key) && key.length > 0
    && timingSafeEqual(createHash('sha256').update(key).digest(), expected);
}
