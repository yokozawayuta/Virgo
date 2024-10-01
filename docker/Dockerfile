FROM node:16-alpine AS build

WORKDIR /app

COPY ../package.json ../package-lock.json ./
RUN npm install

RUN npm install -g @quasar/cli

COPY ../ ./

RUN npm run build:local

FROM nginx:stable-alpine

COPY --from=build /app/dist/spa/ /usr/share/nginx/html/

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
