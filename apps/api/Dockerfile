FROM node:22-alpine AS base
WORKDIR /app
RUN corepack enable

FROM base AS deps
COPY . .
RUN CI=1 pnpm install --frozen-lockfile

FROM deps AS build
RUN pnpm --filter @replyforgeai/api build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN corepack enable
COPY --from=deps /app/package.json /app/pnpm-lock.yaml /app/pnpm-workspace.yaml /app/
COPY --from=deps /app/apps/api/package.json /app/apps/api/package.json
COPY --from=deps /app/apps/api/node_modules /app/apps/api/node_modules
COPY --from=deps /app/packages /app/packages
COPY --from=build /app/apps/api/dist /app/apps/api/dist
EXPOSE 4000
CMD ["node", "apps/api/dist/server.js"]
