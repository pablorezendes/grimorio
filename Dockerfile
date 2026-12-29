FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --include=dev --no-audit --no-fund

COPY index.html tsconfig.json vite.config.ts ./
COPY scripts/offline.mjs ./scripts/
COPY src/ ./src/
COPY public/ ./public/
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ /usr/share/nginx/grimorio/
RUN mkdir -p /var/lib/grimorio && nginx -t
EXPOSE 80
