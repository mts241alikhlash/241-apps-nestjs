# syntax=docker/dockerfile:1
FROM node:26.15.1-alpine AS build
ENV PNPM_HOME=/pnpm
ENV npm_config_store_dir=/pnpm/store
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable
WORKDIR /workspace
COPY . .
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter presence-service...
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" pnpm --filter presence-service prisma:generate \
    && pnpm --filter presence-service... run build
RUN pnpm --filter presence-service deploy --prod --legacy /out

FROM node:26.15.1-alpine AS runner
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /out/ ./
USER node
EXPOSE 3400
CMD ["node", "dist/src/main.js"]
