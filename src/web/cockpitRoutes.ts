import { readOsintTasks } from '../tools/missionContinuity.js';
import { renderOsint } from './cockpitOsint.js';
import { Router, type Request, type Response, type RequestHandler } from 'express';
import { renderCockpitShell, cockpitCsp, cockpitShellCsp, type CockpitInventory } from './cockpitShell.js';
import { createWebRateLimit } from './requestRateLimit.js';

type CockpitDependencies = {
  requireWebLogin: RequestHandler;
  getOsintTasks?: () => ReturnType<typeof readOsintTasks>;
  getInventory: () => Promise<CockpitInventory | null>;
};

export function createCockpitRouter(deps: CockpitDependencies): Router {
  const router = Router();
  const cockpitRateLimit = createWebRateLimit('mcp-cockpit', 60);

  router.get('/cockpit', cockpitRateLimit, deps.requireWebLogin, async (_req: Request, res: Response) => {
    try {
      const inventory = await deps.getInventory();
      const html = renderCockpitShell(inventory);
      res.type('html')
        .set('Content-Security-Policy', cockpitShellCsp())
        .set('X-Content-Type-Options', 'nosniff')
        .set('X-Frame-Options', 'DENY')
        .set('Referrer-Policy', 'strict-origin-when-cross-origin')
        .send(html);
    } catch {
      res.status(500).type('text').send('Erreur cockpit MCP.');
    }
  });

  router.get('/cockpit/osint', cockpitRateLimit, deps.requireWebLogin, async (req: Request, res: Response) => {
    res.type('html').set('Cache-Control', 'private, no-store')
      .set('Content-Security-Policy', cockpitCsp)
      .set('X-Content-Type-Options', 'nosniff')
      .set('X-Frame-Options', 'DENY').set('Referrer-Policy', 'no-referrer');
    try {
      const doc = await (deps.getOsintTasks ?? readOsintTasks)();
      res.send(renderOsint(doc, typeof req.query.q === 'string' ? req.query.q : '',
        typeof req.query.state === 'string' ? req.query.state : ''));
    } catch {
      res.status(503).send(renderOsint(null, '', ''));
    }
  });

  router.get('/cockpit/api/inventory', cockpitRateLimit, deps.requireWebLogin, async (_req: Request, res: Response) => {
    try {
      const inventory = await deps.getInventory();
      if (!inventory) {
        res.status(503).json({ error: 'INVENTORY_UNAVAILABLE' });
        return;
      }
      res.json(inventory);
    } catch {
      res.status(500).json({ error: 'COCKPIT_INVENTORY_ERROR' });
    }
  });

  return router;
}

export type { CockpitInventory } from './cockpitShell.js';
