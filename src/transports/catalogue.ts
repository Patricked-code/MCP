import { TRANSPORT_TYPES, type TransportType } from './registry.js';

export type TransportSupport = 'existing-host' | 'adapter-only' | 'planned';
export interface TransportDescriptor {
  readonly type: TransportType;
  readonly protocol: 'mcp-standard' | 'mcp-legacy' | 'custom';
  readonly support: TransportSupport;
  readonly requiresHostAdmission: boolean;
}
const descriptors: Record<TransportType, Omit<TransportDescriptor, 'type'>> = {
  'streamable-http': { protocol: 'mcp-standard', support: 'existing-host', requiresHostAdmission: true },
  stdio: { protocol: 'mcp-standard', support: 'adapter-only', requiresHostAdmission: true },
  'http-sse': { protocol: 'mcp-legacy', support: 'adapter-only', requiresHostAdmission: true },
  websocket: { protocol: 'custom', support: 'planned', requiresHostAdmission: true },
  'unix-socket': { protocol: 'custom', support: 'adapter-only', requiresHostAdmission: true },
  'named-pipe': { protocol: 'custom', support: 'adapter-only', requiresHostAdmission: true },
  grpc: { protocol: 'custom', support: 'planned', requiresHostAdmission: true }
};
/** Source-level capability inventory, never evidence of runtime activation. */
export function transportCatalogue(): TransportDescriptor[] {
  return TRANSPORT_TYPES.map(type => ({ type, ...descriptors[type] }));
}
