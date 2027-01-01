import { backupTransportHistory, inspectTransportHistory, restoreTransportHistory } from './historySnapshot.js';

// Local operator command. Never mounted as an HTTP or MCP route.
async function main(args: string[]) {
  const [operation, source, directory, digest] = args;
  if (operation === 'inspect' && source && args.length === 2) return inspectTransportHistory(source);
  if (operation === 'backup' && source && directory && args.length === 3) return backupTransportHistory(source, directory);
  if (operation === 'restore' && source && directory && digest && args.length === 4) {
    return restoreTransportHistory(source, directory, digest);
  }
  throw new Error('HISTORY_ARGUMENTS_INVALID');
}

void main(process.argv.slice(2)).then(
  report => process.stdout.write(JSON.stringify(report) + '\n'),
  () => {
    process.stderr.write('HISTORY_OPERATION_FAILED: check arguments, files, digest, storage and destination exclusivity\n');
    process.exitCode = 1;
  }
);
