export const experimentsRoutes = [
    { method: 'POST', path: '/api/v1/experiments', module: 'experiments', description: 'Create experiment' },
    { method: 'GET', path: '/api/v1/experiments', module: 'experiments', description: 'List experiments' },
    { method: 'GET', path: '/api/v1/experiments/:id', module: 'experiments', description: 'Get experiment' },
    { method: 'POST', path: '/api/v1/experiments/:id/variants', module: 'experiments', description: 'Add experiment variants' },
    { method: 'POST', path: '/api/v1/experiments/:id/start', module: 'experiments', description: 'Start experiment' },
    { method: 'POST', path: '/api/v1/experiments/:id/stop', module: 'experiments', description: 'Stop experiment' },
    { method: 'GET', path: '/api/v1/experiments/:id/results', module: 'experiments', description: 'Get experiment results' }
];
