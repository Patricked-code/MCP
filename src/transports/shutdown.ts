export type ShutdownStep = () => void | Promise<void>;
export type ShutdownResult = 'closed' | 'failed' | 'timeout';

/** One bounded, idempotent shutdown. All admitted quiesce steps settle before
 * final drains run, even if a component fails. The caller owns process exit. */
export function createGracefulShutdown(options: {
  timeoutMs: number;
  quiesce: readonly ShutdownStep[];
  drain: readonly ShutdownStep[];
}): () => Promise<ShutdownResult> {
  if (!Number.isSafeInteger(options.timeoutMs) || options.timeoutMs < 1 || options.timeoutMs > 120000) {
    throw new Error('SHUTDOWN_TIMEOUT_INVALID');
  }
  let operation: Promise<ShutdownResult> | undefined;
  const settle = async (steps: readonly ShutdownStep[]): Promise<boolean> => {
    const results = await Promise.allSettled(steps.map(step => Promise.resolve().then(step)));
    return results.every(result => result.status === 'fulfilled');
  };
  return () => {
    if (operation) return operation;
    let timedOut = false;
    let timer: ReturnType<typeof setTimeout>;
    const deadline = new Promise<ShutdownResult>(resolve => {
      timer = setTimeout(() => { timedOut = true; resolve('timeout'); }, options.timeoutMs);
    });
    const closing = (async (): Promise<ShutdownResult> => {
      const quiesced = await settle(options.quiesce);
      if (timedOut) return 'timeout';
      const drained = await settle(options.drain);
      return quiesced && drained ? 'closed' : 'failed';
    })();
    operation = Promise.race([closing, deadline]).finally(() => clearTimeout(timer));
    return operation;
  };
}
