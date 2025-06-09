FROM node:22-slim

WORKDIR /woolywebapp/app

COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
COPY  /.next            ./.next
COPY  /public           ./public
COPY  /.next/static   ./.next/static
COPY  /node_modules     ./node_modules
COPY  /package.json     ./package.json
EXPOSE 3000
CMD ["npm","start"]
