FROM node:22-alpine

WORKDIR /app

# Install production dependencies from lockfile
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy backend source code
COPY src ./src

ENV NODE_ENV=production

# Express server listens on 5001 by default
EXPOSE 5001

CMD ["npm", "start"]
