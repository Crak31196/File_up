export const tweetsRoutes = [
    {
        method: 'POST',
        path: '/api/v1/content/tweet/generate',
        module: 'tweets',
        description: 'Generate tweet candidates using historical tweet learning, hook memory, and topic intelligence'
    },
    {
        method: 'POST',
        path: '/api/v1/content/quote/generate',
        module: 'tweets',
        description: 'Generate quote tweet candidates using hook memory and topic intelligence'
    },
    {
        method: 'POST',
        path: '/api/v1/content/tweet/intelligence',
        module: 'tweets',
        description: 'Analyze historical top tweets and return hook, keyword, and hashtag recommendations'
    }
];
