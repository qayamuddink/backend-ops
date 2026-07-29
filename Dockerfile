# Stage 1: Build stage
FROM oven/bun:1-alpine AS builder

WORKDIR /app

# Copy dependency configs
COPY package.json bun.lock ./

# Install dependencies
RUN bun install --frozen-lockfile

# Copy Prisma schema and config files
COPY prisma ./prisma
COPY prisma.config.ts ./
COPY tsconfig.json ./

# Generate Prisma Client
RUN bunx prisma generate

# Copy source code
COPY src ./src

# Stage 2: Runner stage
FROM oven/bun:1-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Copy package.json, generated node_modules and Prisma generated files from builder
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/src ./src
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./

EXPOSE 3000

# Run the Express server
CMD ["bun", "run", "start"]
