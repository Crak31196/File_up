export const xIntegrationRoutes = [
    { method: 'GET', path: '/api/v1/integrations/x/connect', module: 'integrations/x', description: 'Start X OAuth flow' },
    { method: 'GET', path: '/api/v1/integrations/x/callback', module: 'integrations/x', description: 'Handle X OAuth callback' },
    { method: 'GET', path: '/api/v1/integrations/x/accounts', module: 'integrations/x', description: 'List connected X accounts' },
    { method: 'PATCH', path: '/api/v1/integrations/x/permissions', module: 'integrations/x', description: 'Update X permission level' },
    { method: 'POST', path: '/api/v1/integrations/x/revoke', module: 'integrations/x', description: 'Revoke X integration' }
];
