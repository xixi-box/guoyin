# ============================================================
# Guoyin Mall SPA Dockerfile (多阶段构建)
# 技术栈: Vite + React + TypeScript
# 部署端口: 10000
# ============================================================

# ---- Stage 1: Build ----
FROM node:20-alpine AS builder
WORKDIR /app

# 利用 Docker 层缓存：先拷贝依赖清单
COPY package.json package-lock.json ./
RUN npm ci

# 拷贝源码并构建
COPY . .
RUN npm run build

# ---- Stage 2: Runtime ----
FROM nginx:alpine

# 复制构建产物
COPY --from=builder /app/dist /usr/share/nginx/html

# 复制 nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 清理 Nginx 默认页面
RUN rm -f /usr/share/nginx/html/50x.html

EXPOSE 10000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:10000/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
