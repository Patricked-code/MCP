import type { AdmittedDuplexChannel } from './duplex.js';

/** Structural interface for an already authenticated Node WebSocket peer.
 * The host owns upgrade authentication, origin checks and maxPayload.
 */
export interface AdmittedWebSocket {
  on(event: 'message', listener: (data: Buffer, isBinary: boolean) => void): unknown;
  on(event: 'error', listener: (error: Error) => void): unknown;
  on(event: 'close', listener: () => void): unknown;
  off(event: 'message', listener: (data: Buffer, isBinary: boolean) => void): unknown;
  off(event: 'error', listener: (error: Error) => void): unknown;
  off(event: 'close', listener: () => void): unknown;
  send(data: string, callback: (error?: Error) => void): void;
  close(): void;
  readonly readyState: number;
}

export function admittedWebSocketChannel(peer: AdmittedWebSocket, maxBytes = 1_048_576): AdmittedDuplexChannel {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1) throw new Error('WS_LIMIT_INVALID');
  return {
    subscribe(handlers) {
      const message = (data: Buffer, isBinary: boolean) => {
        if (isBinary || !Buffer.isBuffer(data) || data.length > maxBytes) {
          handlers.error(new Error('WS_FRAME_REJECTED')); return;
        }
        let value: unknown;
        try { value = JSON.parse(data.toString('utf8')); }
        catch { handlers.error(new Error('WS_JSON_INVALID')); return; }
        handlers.message(value);
      };
      peer.on('message', message);
      peer.on('error', handlers.error);
      peer.on('close', handlers.close);
      return () => {
        peer.off('message', message);
        peer.off('error', handlers.error);
        peer.off('close', handlers.close);
      };
    },
    async send(message) {
      if (peer.readyState !== 1) throw new Error('WS_NOT_OPEN');
      const data = JSON.stringify(message);
      if (Buffer.byteLength(data) > maxBytes) throw new Error('WS_FRAME_REJECTED');
      await new Promise<void>((resolve, reject) => peer.send(data, error => error ? reject(error) : resolve()));
    },
    async close() { peer.close(); }
  };
}
