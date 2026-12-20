# ----------- STAGE 1: Base -----------
FROM node:26.15.1-alpine3.24 AS base
WORKDIR /app

# ----------- STAGE 2: Production dependencies -----------
FROM base AS dependencies

COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts

# ----------- STAGE 3: Production -----------
FROM base AS production

ENV NODE_ENV=production

COPY --from=dependencies /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src

USER 1000:1000

EXPOSE 5010

CMD ["node", "src/app.ts"]
