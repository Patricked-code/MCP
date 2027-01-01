import { startHttpServer } from './server.js';
import { logger } from './logger.js';
import { liveStateEngine, startLiveStateEngine } from './liveState/engine.js';
import { startConfiguredCugPilotReceiptConsumer } from './cug/receiptConsumerWiring.js';

let stopping = false;
let stopCug: (() => Promise<void>) | undefined;

// HTTP tool registration must precede the first Live State observation.
startHttpServer({
  stopBackground: async () => {
    stopping = true;
    liveStateEngine.stopPolling();
    const results = await Promise.allSettled([liveStateEngine.drain(), stopCug?.()]);
    if (results.some(result => result.status === 'rejected')) throw new Error('BACKGROUND_SHUTDOWN_FAILED');
  },
  drainBackground: () => liveStateEngine.drain()
}).then(() => {
  if (stopping) return;
  startLiveStateEngine();
  stopCug = startConfiguredCugPilotReceiptConsumer();
}).catch((error) => {
  logger.fatal({ error }, 'Impossible de démarrer wealthtech_ssh_bridge');
});
