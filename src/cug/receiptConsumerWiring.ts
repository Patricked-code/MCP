import { env } from '../config/env.js';
import { readGitRegistryEvidence } from '../github/registry.js';
import { logger } from '../logger.js';
import { readCugPilotPrivateKey } from './pilotCredentials.js';
import { collectCugPilotInventory } from './pilotInventory.js';
import { CUG_PILOT_RECEIPT_DIRECTORIES, configureCugPilotReceiptConsumer, createCugPilotReceiptConsumer, startCugPilotReceiptPolling } from './receiptConsumer.js';

export function startConfiguredCugPilotReceiptConsumer(): () => Promise<void> {
  let stop: () => Promise<void> = () => Promise.resolve();
  const status = configureCugPilotReceiptConsumer({
    enabled: env.MCP_CUG_RECEIPT_CONSUMER_ENABLED, webhookEnabled: env.MCP_CUG_WEBHOOK_ENABLED,
    rawInstallationId: env.MCP_CUG_WEBHOOK_PILOT_INSTALLATION_ID
  }, installationId => { stop = start(installationId); });
  if (status === 'invalid') {
    logger.warn({ reasonCode: 'CUG_RECEIPT_CONSUMER_SCOPE_UNAVAILABLE' }, 'Consommateur CUG inactif');
  }
  return stop;
}

function start(installationId: number): () => Promise<void> {
  const consumer = createCugPilotReceiptConsumer({
    ...CUG_PILOT_RECEIPT_DIRECTORIES,
    installationId,
    collect: (id) => collectCugPilotInventory(id, {
      readPrivateKey: readCugPilotPrivateKey, fetchImpl: fetch, readRegistryEvidence: readGitRegistryEvidence,
      now: () => new Date()
    })
  });
  return startCugPilotReceiptPolling({
    run: consumer.run,
    onSummary: ({ stored, coverageUnverified, failed }) => {
      if (coverageUnverified) logger.warn({ reasonCode: 'CUG_RECEIPT_COVERAGE_UNVERIFIED', coverageUnverified }, 'Couverture CUG non vérifiée');
      if (failed) logger.warn({ reasonCode: 'CUG_RECEIPT_REFRESH_RETRY_PENDING', failed }, 'Traitement CUG partiel');
      if (stored) logger.info({ stored }, 'Inventaire CUG actualisé');
    },
    onError: () => logger.warn({ reasonCode: 'CUG_RECEIPT_SCAN_UNAVAILABLE' }, 'Journal CUG indisponible')
  });
}
