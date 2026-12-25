# syntax=docker/dockerfile:1
FROM node:26.15.1-alpine AS build
ENV PNPM_HOME=/pnpm
ENV npm_config_store_dir=/pnpm/store
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable
WORKDIR /workspace
COPY . .
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter admission-service...
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" pnpm --filter admission-service prisma:generate \
    && pnpm --filter admission-service... run build
RUN pnpm --filter admission-service deploy --prod --legacy /out

FROM node:26.15.1-alpine AS runner
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /out/ ./
USER node
EXPOSE 3700
CMD ["node", "dist/src/main.js"]
