FROM node:20-alpine AS builder
WORKDIR /app

# L'image Node définit souvent NODE_ENV=production, ce qui exclut les devDependencies
# (typescript, vite) alors qu'elles sont nécessaires au build.
ENV NODE_ENV=development

# Install deps
COPY package.json package-lock.json* ./
RUN npm ci --silent

# Build
COPY . .
ENV NODE_ENV=production
RUN npm run build

FROM nginx:stable-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY docker/nginx/frontend.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
