export const optimizationRoutes = [
  { method: 'POST', path: '/api/v1/optimization/reply', module: 'optimization', description: 'Optimize reply' },
  { method: 'POST', path: '/api/v1/optimization/tweet', module: 'optimization', description: 'Optimize tweet' },
  { method: 'POST', path: '/api/v1/optimization/thread', module: 'optimization', description: 'Optimize thread' },
  { method: 'POST', path: '/api/v1/optimization/loop', module: 'optimization', description: 'Run optimization loop' }
] as const;
