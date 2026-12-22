# Static front (customer app on :8080, console on :8081) behind nginx, which proxies /api to the backend.
# Build from the repository root:  docker build -f docker/Dockerfile -t epc-frontend .
FROM node:20-alpine AS build
WORKDIR /src
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages ./packages
COPY web ./web
COPY console ./console
RUN npm ci && npm run build

FROM nginx:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/web/dist /usr/share/nginx/html/web
COPY --from=build /src/console/dist /usr/share/nginx/html/console
EXPOSE 8080 8081
