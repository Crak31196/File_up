import type { RouteDefinition } from '@replyforgeai/types';
import { repliesRoutes } from '../modules/replies/replies.routes';
import { tweetsRoutes } from '../modules/tweets/tweets.routes';
import { threadsRoutes } from '../modules/threads/threads.routes';
import { personaRoutes } from '../modules/persona/persona.routes';
import { analyticsRoutes } from '../modules/analytics/analytics.routes';
import { automationRoutes } from '../modules/automation/automation.routes';
import { trendRadarRoutes } from '../modules/trend-radar/trend-radar.routes';
import { aiMemoryRoutes } from '../modules/ai-memory/ai-memory.routes';
import { scoringRoutes } from '../modules/scoring/scoring.routes';
import { optimizationRoutes } from '../modules/optimization/optimization.routes';
import { experimentsRoutes } from '../modules/experiments/experiments.routes';
import { xIntegrationRoutes } from '../modules/integrations/x/x.routes';

export const routeCatalog: RouteDefinition[] = [
  { method: 'GET', path: '/health', module: 'health', description: 'Health check' },
  ...repliesRoutes,
  ...tweetsRoutes,
  ...threadsRoutes,
  ...personaRoutes,
  ...analyticsRoutes,
  ...automationRoutes,
  ...trendRadarRoutes,
  ...aiMemoryRoutes,
  ...scoringRoutes,
  ...optimizationRoutes,
  ...experimentsRoutes,
  ...xIntegrationRoutes
];
