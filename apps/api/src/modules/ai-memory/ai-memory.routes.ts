export const aiMemoryRoutes = [
  { method: 'GET', path: '/api/v1/memory', module: 'ai-memory', description: 'List memory entries' },
  { method: 'POST', path: '/api/v1/memory/summarize', module: 'ai-memory', description: 'Summarize memory' },
  { method: 'GET', path: '/api/v1/memory/learning-profile', module: 'ai-memory', description: 'Get learning profile' }
] as const;
