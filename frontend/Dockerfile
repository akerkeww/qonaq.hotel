# ---- stage 1: проверка сборки (синтаксис всех JS-модулей) ----
FROM node:22-alpine AS check
WORKDIR /site
COPY index.html styles.css ./
COPY js ./js
COPY img ./img
COPY fonts ./fonts
RUN for f in js/*.js; do node --check "$f"; done

# ---- stage 2: минимальный runtime без root (uid 101), порт 8080 ----
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=check /site /usr/share/nginx/html
EXPOSE 8080
