# Stage 1: build
FROM node:22 AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install

COPY . .

# Stage 2: production
FROM node:22-alpine AS production

WORKDIR /app

# create user
RUN addgroup -S app && adduser -S app -G app

COPY --from=builder /app ./

# fix permission
RUN chown -R app:app /app

# switch user
USER app

ENV NODE_ENV=production

RUN npm prune --production

EXPOSE 3000

CMD ["node", "index.js"]





