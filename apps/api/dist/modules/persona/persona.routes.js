export const personaRoutes = [
    { method: 'GET', path: '/api/v1/personas', module: 'persona', description: 'List personas' },
    { method: 'POST', path: '/api/v1/personas', module: 'persona', description: 'Create persona' },
    { method: 'GET', path: '/api/v1/personas/:id', module: 'persona', description: 'Get persona' },
    { method: 'PATCH', path: '/api/v1/personas/:id', module: 'persona', description: 'Update persona' },
    { method: 'DELETE', path: '/api/v1/personas/:id', module: 'persona', description: 'Delete persona' }
];
