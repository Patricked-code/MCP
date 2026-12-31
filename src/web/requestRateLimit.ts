import { ipKeyGenerator, rateLimit } from 'express-rate-limit';

export function createWebRateLimit(identifier: string, limit: number, skipSuccessfulRequests = false) {
  return rateLimit({
    identifier,
    limit,
    windowMs: 60_000,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skipSuccessfulRequests,
    // Connections from the same socket peer share a budget regardless
    // of forwarded headers from the caller or reverse proxy.
    keyGenerator: req => ipKeyGenerator(req.socket.remoteAddress ?? 'unknown'),
    message: { error: 'temporarily_unavailable' }
  });
}
