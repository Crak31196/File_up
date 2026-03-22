#!/bin/bash

echo "🚀 ReplyForgeAI Setup"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
  echo "📋 Creating .env from .env.example..."
  cp .env.example .env
  echo "✅ Created .env - please update with your API keys"
fi

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
pnpm install

# Build packages
echo ""
echo "🔨 Building packages..."
pnpm build

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update .env with your API keys (OPENAI_API_KEY, etc.)"
echo "2. Run: pnpm dev (to start all services in development)"
echo "3. Open: http://localhost:3000 (for web dashboard)"
echo "4. API: http://localhost:4000/api/v1 (backend API)"
echo ""
echo "For extension testing:"
echo "1. Open Chrome: chrome://extensions/"
echo "2. Enable Developer Mode"
echo "3. Load unpacked: apps/extension/src"
echo ""
