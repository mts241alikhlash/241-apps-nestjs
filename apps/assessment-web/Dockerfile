# syntax=docker/dockerfile:1
FROM node:26.15.1-alpine AS build
ENV PNPM_HOME=/pnpm
ENV npm_config_store_dir=/pnpm/store
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable
WORKDIR /workspace
COPY . .
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter assessment-web...
RUN pnpm --filter assessment-web run build

FROM nginxinc/nginx-unprivileged:1.30.5-alpine
COPY apps/assessment-web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/apps/assessment-web/dist /usr/share/nginx/html
EXPOSE 8080
