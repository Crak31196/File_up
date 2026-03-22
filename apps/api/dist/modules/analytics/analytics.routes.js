export const analyticsRoutes = [
    { method: 'GET', path: '/api/v1/analytics/dashboard', module: 'analytics', description: 'Get dashboard summary' },
    { method: 'GET', path: '/api/v1/analytics/performance', module: 'analytics', description: 'Get performance report' },
    { method: 'GET', path: '/api/v1/analytics/learning', module: 'analytics', description: 'Get learning summary' },
    { method: 'GET', path: '/api/v1/analytics/best-times', module: 'analytics', description: 'Get best posting times' },
    { method: 'GET', path: '/api/v1/analytics/top-content', module: 'analytics', description: 'Get top content' }
];
