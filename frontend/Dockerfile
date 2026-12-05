# ==============================================================================
# AI Samrat Project Dashboard - Frontend Container (React 18 + Vite + Nginx)
# ==============================================================================

# Stage 1: Build React SPA
FROM node:20-alpine AS builder
WORKDIR /app/frontend

RUN npm install -g pnpm

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml* .npmrc* ./
RUN pnpm install

COPY . ./
RUN pnpm run build

# Stage 2: Serve static SPA & reverse-proxy API requests to backend
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/frontend/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
