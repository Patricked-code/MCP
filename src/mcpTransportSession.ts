import type { Request, Response } from 'express';

/**
 * Transports live in memory, so every restart loses them. The MCP specification
 * requires 404 for an unknown session: it tells the client to initialize again.
 * A 400 leaves the client stuck on the lost session until a manual reconnection.
 */
export function rejectMcpSession(req: Request, res: Response): void {
  if (req.header('mcp-session-id')) {
    res.status(404).json({ jsonrpc: '2.0', error: { code: -32001, message: 'Session not found' }, id: null });
    return;
  }
  res.status(400).json({ error: 'Invalid or missing MCP session' });
}
