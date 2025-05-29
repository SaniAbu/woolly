FROM node:22 as base
WORKDIR /woollywepapp/app
COPY package*.json ./
EXPOSE 3000

FROM base as builder
WORKDIR /woollywepapp/app
COPY . .
RUN npm ci
RUN npm run build