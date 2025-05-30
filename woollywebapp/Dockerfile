FROM node:22

WORKDIR /woolywebapp/app

ARG SUPABASE_URL
ARG SUPABASE_ANON_KEY
ENV SUPABASE_URL=$SUPABASE_URL \
    SUPABASE_ANON_KEY=$SUPABASE_ANON_KEY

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
