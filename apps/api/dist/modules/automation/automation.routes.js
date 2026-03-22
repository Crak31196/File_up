export const automationRoutes = [
    { method: 'GET', path: '/api/v1/automation/rules', module: 'automation', description: 'List automation rules' },
    { method: 'POST', path: '/api/v1/automation/rules', module: 'automation', description: 'Create automation rule' },
    { method: 'GET', path: '/api/v1/automation/rules/:id', module: 'automation', description: 'Get automation rule' },
    { method: 'PATCH', path: '/api/v1/automation/rules/:id', module: 'automation', description: 'Update automation rule' },
    { method: 'DELETE', path: '/api/v1/automation/rules/:id', module: 'automation', description: 'Delete automation rule' },
    { method: 'POST', path: '/api/v1/automation/rules/:id/toggle', module: 'automation', description: 'Toggle automation rule' },
    { method: 'GET', path: '/api/v1/automation/runs', module: 'automation', description: 'List automation runs' }
];
