FROM node:26-alpine

WORKDIR /app
ENV NODE_ENV=production

# Manifests first, so the npm install layer is cached until package*.json changes.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src

USER node

EXPOSE 5050
CMD ["node", "src/server.js"]
