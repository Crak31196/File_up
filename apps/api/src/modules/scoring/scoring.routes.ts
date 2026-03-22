export const scoringRoutes = [
  { method: 'POST', path: '/api/v1/scoring/reply', module: 'scoring', description: 'Score reply' },
  { method: 'POST', path: '/api/v1/scoring/tweet', module: 'scoring', description: 'Score tweet' },
  { method: 'POST', path: '/api/v1/scoring/thread', module: 'scoring', description: 'Score thread' }
] as const;
