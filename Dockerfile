# syntax=docker/dockerfile:1

# ---- Stage 1: build the static site ----
# Node 26 is the Active LTS line (since 2026-10-28). Pin the patch for reproducible builds.
FROM node:26.13.1-slim AS build

WORKDIR /app

# Copy only the manifests first so the dependency layer is cached
# until package.json / package-lock.json change.
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund

COPY . .

ENV CI=true \
    GENERATE_SOURCEMAP=false
RUN npm run build

# ---- Stage 2: serve with unprivileged nginx (runs as uid 101, listens on 8080) ----
FROM nginxinc/nginx-unprivileged:1.30-alpine-slim

# Static-site config: cache hashed assets, never cache index.html,
# fall back to index.html for unknown paths.
COPY <<'NGINX' /etc/nginx/conf.d/default.conf
server {
    listen       8080;
    server_name  _;
    root         /usr/share/nginx/html;
    index        index.html;

    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;

    location /static/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
NGINX

COPY --from=build --chown=101:101 /app/build /usr/share/nginx/html

USER 101
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
