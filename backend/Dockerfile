# Production image for the API.
FROM node:26-alpine

WORKDIR /app
ENV NODE_ENV=production

# Copy the manifests first so Docker can cache the npm install layer:
# it only re-runs when package*.json changes, not on every code change.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src

# Run as the unprivileged "node" user that the base image provides.
USER node

EXPOSE 5050
CMD ["node", "src/server.js"]
