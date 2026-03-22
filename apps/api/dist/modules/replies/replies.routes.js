export const repliesRoutes = [
    {
        method: 'POST',
        path: '/api/v1/content/reply/generate',
        module: 'replies',
        description: 'Generate reply candidates'
    },
    {
        method: 'POST',
        path: '/api/v1/scoring/reply',
        module: 'replies',
        description: 'Score a reply candidate'
    },
    {
        method: 'POST',
        path: '/api/v1/optimization/reply',
        module: 'replies',
        description: 'Optimize a reply candidate'
    },
    {
        method: 'POST',
        path: '/api/v1/optimization/loop',
        module: 'replies',
        description: 'Run generate-score-optimize loop'
    }
];
