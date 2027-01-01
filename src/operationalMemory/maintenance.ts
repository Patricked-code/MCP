type TimerHandle = { unref?: () => void };

export type OperationalMemoryMaintenanceCycle = {
  expiredSessionCount: number;
  expiredLockCount: number;
  requeuedTaskCount: number;
};

type MaintenanceOptions<Timer extends TimerHandle> = {
  expireSessions: () => Promise<number>;
  expireLocks?: () => Promise<number>;
  reconcileSessionLockIds?: () => Promise<number>;
  requeueTerminalTasks?: () => Promise<number>;
  intervalMs?: number;
  setInterval?: (callback: () => void, intervalMs: number) => Timer;
  clearInterval?: (timer: Timer) => void;
  onCycle?: (summary: OperationalMemoryMaintenanceCycle) => void | Promise<void>;
  onError?: (error: unknown) => void;
};

export type OperationalMemoryMaintenance = {
  stop(): Promise<void>;
};

export function startOperationalMemoryMaintenance<Timer extends TimerHandle = NodeJS.Timeout>(
  options: MaintenanceOptions<Timer>
): OperationalMemoryMaintenance {
  const setTimer = options.setInterval ?? ((callback, intervalMs) => (
    globalThis.setInterval(callback, intervalMs) as unknown as Timer
  ));
  const clearTimer = options.clearInterval ?? ((timer) => {
    globalThis.clearInterval(timer as unknown as NodeJS.Timeout);
  });
  let stopped = false;
  let inFlight: Promise<void> | undefined;
  const timer = setTimer(() => {
    if (stopped || inFlight) return;
    const cycle = Promise.resolve().then(async () => {
      // Do not let an early rejection hide its still-running sibling write.
      const [sessions, locks] = await Promise.allSettled([
        Promise.resolve().then(options.expireSessions),
        Promise.resolve().then(() => options.expireLocks?.() ?? 0)
      ]);
      if (sessions.status === 'rejected') throw sessions.reason;
      if (locks.status === 'rejected') throw locks.reason;
      await options.reconcileSessionLockIds?.();
      const requeuedTaskCount = await (options.requeueTerminalTasks?.() ?? Promise.resolve(0));
      await options.onCycle?.({
        expiredSessionCount: sessions.value, expiredLockCount: locks.value, requeuedTaskCount
      });
    });
    inFlight = cycle.finally(() => { inFlight = undefined; });
    void inFlight.catch(error => {
      try { options.onError?.(error); } catch { /* reporting cannot leave an unhandled rejection */ }
    });
  }, options.intervalMs ?? 60_000);
  timer.unref?.();

  return {
    stop() {
      if (!stopped) {
        stopped = true;
        clearTimer(timer);
      }
      return inFlight ?? Promise.resolve();
    }
  };
}
