# Base image
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (including dev for any build scripts if needed, but typically only prod)
RUN npm ci

# Copy application source
COPY . .

# Multi-stage: Production image
FROM node:20-alpine

WORKDIR /app

# Copy node_modules and source from builder
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app ./

# Set environment to production
ENV NODE_ENV=production

# Expose port
EXPOSE 3000

# Start command
CMD ["node", "server.js"]
