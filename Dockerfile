FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=7860
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 7860
CMD ["node", "server/server.js"]
