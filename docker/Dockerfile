# docker/Dockerfile
FROM node:16-alpine AS dependencies

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install

FROM node:16-alpine AS build

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules

RUN npm install -g @quasar/cli

COPY . ./

RUN npm run build:local

FROM nginx:stable-alpine

COPY --from=build /app/dist/spa/ /usr/share/nginx/html/

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
