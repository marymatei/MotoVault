FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production

# First the dependencies: this layer stays in the cache while package*.json does not change
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src

# Do not run as root in the container
USER node
EXPOSE 3001
CMD ["node", "src/server.js"]