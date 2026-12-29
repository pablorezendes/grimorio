FROM node:22-alpine AS painel
WORKDIR /app
RUN mkdir /dados && chown node:node /dados && chmod 700 /dados
COPY server/ ./server/
COPY public/amostra.pdf ./public/amostra.pdf
USER node
CMD ["node","server/api.mjs"]

FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --include=dev --no-audit --no-fund

COPY index.html tsconfig.json vite.config.ts vite.admin.ts ./
COPY admin/index.html ./admin/index.html
COPY scripts/offline.mjs ./scripts/
COPY src/ ./src/
COPY public/ ./public/
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ /usr/share/nginx/grimorio/
RUN nginx -t
EXPOSE 80
