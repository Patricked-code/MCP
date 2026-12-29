import type { AdmittedDuplexChannel } from './duplex.js';

export interface GrpcJsonEnvelope { json: Buffer; }
/** Already admitted bidirectional RPC stream. Host owns TLS, authentication,
 * deadlines, protobuf codec and gRPC message size limits.
 */
export interface AdmittedGrpcStream {
  on(event: 'data', listener: (value: GrpcJsonEnvelope) => void): unknown;
  on(event: 'error', listener: (error: Error) => void): unknown;
  on(event: 'end' | 'cancelled', listener: () => void): unknown;
  off(event: 'data', listener: (value: GrpcJsonEnvelope) => void): unknown;
  off(event: 'error', listener: (error: Error) => void): unknown;
  off(event: 'end' | 'cancelled', listener: () => void): unknown;
  write(value: GrpcJsonEnvelope, callback: (error?: Error | null) => void): unknown;
  end(): void;
}
export function admittedGrpcChannel(stream: AdmittedGrpcStream, maxBytes = 1_048_576): AdmittedDuplexChannel {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1) throw new Error('GRPC_LIMIT_INVALID');
  let ended = false;
  return {
    subscribe(handlers) {
      const data = (value: GrpcJsonEnvelope) => {
        if (ended) return;
        if (!Buffer.isBuffer(value?.json) || value.json.length > maxBytes) {
          handlers.error(new Error('GRPC_FRAME_REJECTED')); return;
        }
        let message: unknown;
        try { message = JSON.parse(value.json.toString('utf8')); }
        catch { handlers.error(new Error('GRPC_JSON_INVALID')); return; }
        handlers.message(message);
      };
      const end = () => { if (!ended) { ended = true; handlers.close(); } };
      stream.on('data', data);
      stream.on('error', handlers.error);
      stream.on('end', end);
      stream.on('cancelled', end);
      return () => {
        stream.off('data', data);
        stream.off('error', handlers.error);
        stream.off('end', end);
        stream.off('cancelled', end);
      };
    },
    async send(message) {
      if (ended) throw new Error('GRPC_STREAM_ENDED');
      const json = Buffer.from(JSON.stringify(message));
      if (json.length > maxBytes) throw new Error('GRPC_FRAME_REJECTED');
      await new Promise<void>((resolve, reject) => stream.write({ json }, error => error ? reject(error) : resolve()));
    },
    async close() { if (!ended) { ended = true; stream.end(); } }
  };
}
