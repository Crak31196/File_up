FROM node:22-alpine AS base
WORKDIR /app
RUN corepack enable

FROM base AS deps
COPY . .
RUN CI=1 pnpm install --frozen-lockfile

FROM deps AS build
RUN pnpm --filter @replyforgeai/web build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN corepack enable
COPY --from=deps /app/package.json /app/pnpm-lock.yaml /app/pnpm-workspace.yaml /app/
COPY --from=deps /app/apps/web/package.json /app/apps/web/package.json
COPY --from=deps /app/apps/web/node_modules /app/apps/web/node_modules
COPY --from=build /app/apps/web/.next /app/apps/web/.next
COPY --from=deps /app/apps/web/next.config.ts /app/apps/web/next.config.ts
COPY --from=deps /app/apps/web/next-env.d.ts /app/apps/web/next-env.d.ts
COPY --from=deps /app/apps/web/tsconfig.json /app/apps/web/tsconfig.json
COPY --from=deps /app/apps/web/src /app/apps/web/src
EXPOSE 3000
CMD ["pnpm", "--filter", "@replyforgeai/web", "start", "-p", "3000"]
