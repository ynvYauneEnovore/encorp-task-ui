FROM node:22-slim AS builder
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY . .
RUN npm run build

# Corre sin privilegios y escucha en el 8080.
FROM nginxinc/nginx-unprivileged:1.29-alpine
# De ejemplo, para probar en tu equipo: cámbialas al publicar.
ENV API_URL=http://localhost:3000 \
    KEYCLOAK_URL=http://localhost:8080 \
    KEYCLOAK_REALM=worker \
    KEYCLOAK_CLIENT_ID=worker
# nginx reemplaza las variables de la plantilla al arrancar.
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=builder /app/build /usr/share/nginx/html
EXPOSE 8080
