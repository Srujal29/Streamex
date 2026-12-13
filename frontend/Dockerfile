# Stage 1: Build the React + Vite application
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# Vite embeds VITE_* environment variables at build time
ARG VITE_STREAM_API_KEY
ENV VITE_STREAM_API_KEY=${VITE_STREAM_API_KEY}

COPY index.html vite.config.js tailwind.config.js postcss.config.js ./
COPY public ./public
COPY src ./src

RUN npm run build

# Stage 2: Serve static files with Nginx
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
