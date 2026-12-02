FROM node:24-alpine
WORKDIR /app
# works for campus-connect-api folder
COPY package*.json ./
RUN npm ci --omit=dev
# dev environment and production environment, npm ci specific version jo mention karenge vhi install karega instad of npm install
COPY --chown=node:node . .

ENV NODE_ENV=production
EXPOSE 3001
USER node
CMD ["node", "server.js"]
# The command that runs when the container start
