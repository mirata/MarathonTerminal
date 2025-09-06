# Stage 1: Build
FROM node:22 AS builder

WORKDIR /repo

COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn/ .yarn/
COPY client/ client/
RUN yarn install --immutable

RUN yarn build

# Serve built client with nginx
FROM nginx:alpine

COPY --from=builder /repo/client/dist /usr/share/nginx/html
COPY client/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
