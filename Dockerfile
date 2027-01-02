# syntax=docker/dockerfile:1

# ========================================
# Stage 1: Frontend build
# ========================================

FROM node:22-bookworm-slim AS client-build

WORKDIR /app/client

COPY client/package.json client/package-lock.json ./

RUN npm ci --include=dev

COPY client/ ./

ENV VITE_API_URL=/api

RUN npm run build

# ========================================
# Stage 2: Backend build
# ========================================

FROM node:22-bookworm-slim AS server-build

WORKDIR /app/server

COPY server/package.json server/package-lock.json ./

RUN npm ci --include=dev

COPY server/ ./

RUN npm run build

# ========================================
# Stage 3: Production runtime
# ========================================

FROM node:22-bookworm-slim AS runtime

ENV NODE_ENV=production
ENV PORT=5000

WORKDIR /app/server

COPY server/package.json server/package-lock.json ./

RUN npm ci --omit=dev && npm cache clean --force

COPY --from=server-build /app/server/dist ./dist

COPY --from=client-build /app/client/dist /app/client/dist

USER node

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/server.js"]
