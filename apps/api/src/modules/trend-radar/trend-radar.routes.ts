export const trendRadarRoutes = [
  { method: 'GET', path: '/api/v1/trends', module: 'trend-radar', description: 'List trends' },
  { method: 'GET', path: '/api/v1/trends/opportunities', module: 'trend-radar', description: 'List trend opportunities' },
  { method: 'POST', path: '/api/v1/trends/generate-from-trend', module: 'trend-radar', description: 'Generate content from trend' }
] as const;
