# ReplyForgeAI MVP Quick Start

Get ReplyForgeAI running locally in 5 minutes.

## Prerequisites
- Node.js 18+ 
- pnpm (`npm install -g pnpm`)
- Chrome/Chromium (for extension testing)

## Setup (One Command)

```bash
bash setup.sh
```

This will:
1. Copy `.env.example` to `.env`
2. Install dependencies
3. Build all packages

## Start the Project

```bash
pnpm dev
```

This starts:
- **API**: http://localhost:4000 (replies/scoring/optimization)
- **Web**: http://localhost:3000 (dashboard)
- **Auto-watch**: TypeScript changes auto-rebuild

## Test the API

Open terminal and run:

```bash
curl -X POST http://localhost:4000/api/v1/content/reply/generate \
  -H "Content-Type: application/json" \
  -d '{
    "context": {
      "postText": "AI is changing everything"
    }
  }'
```

You should get 3 reply variants in the response.

## Load the Extension (Chrome)

1. Open `chrome://extensions/`
2. Enable **Developer Mode** (toggle, top right)
3. Click **Load unpacked**
4. Navigate to: `/Users/rakchaud/Downloads/replyforgeai/apps/extension`
5. Extension loads!

## Test the Extension

1. Go to https://x.com
2. Find any tweet
3. Look for "✨ AI Reply" button next to the reply button
4. Click it and generate replies

## Using Real OpenAI API

Update `.env`:
```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-your-key-here
```

Then restart the API:
```bash
pnpm dev
```

All requests will now use real GPT-4o with structured outputs.

## Project Layout

```
apps/
  api/        ← Backend API (replies, scoring, optimization)
  web/        ← Next.js dashboard
  extension/  ← Chrome extension

packages/
  ai-core/           ← AI provider abstraction
  prompts/           ← Prompt builders
  prompt-schemas/    ← Zod validation schemas
  types/             ← Shared types
```

## API Endpoints

| Endpoint | What It Does |
|----------|-------------|
| `POST /api/v1/content/reply/generate` | Generate 3 reply variants |
| `POST /api/v1/scoring/reply` | Score a draft reply |
| `POST /api/v1/optimization/reply` | Optimize/rewrite a draft |

## Common Commands

```bash
pnpm build      # Build all packages
pnpm lint       # Lint code
pnpm typecheck  # TypeScript type checking
pnpm test       # Run tests
pnpm format     # Format code
```

## Next

- Read full [README.md](./README.md) for architecture
- Check [replyforgeai-master-prompt.md](../prompts/replyforgeai-master-prompt.md) for product spec
- Review [docs/](./docs/) for architecture deep-dives

---

## Stuck?

API won't start:
```bash
lsof -i :4000  # Check if port is in use
pnpm build     # Rebuild packages
```

Extension not showing:
- Check Chrome console (F12) for errors
- Make sure `chrome://extensions/` shows the extension
- Reload the extension (refresh icon)
- Ensure you're on https://x.com

Need OpenAI instead of mock:
- Get API key: https://platform.openai.com/api-keys  
- Update `.env`
- Restart the dev server
