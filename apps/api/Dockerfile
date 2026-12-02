FROM node:24-bookworm-slim

WORKDIR /app
ENV DATABASE_URL=file:/data/task-manager.db
ENV PORT=3001

COPY package*.json ./
RUN npm ci
COPY prisma ./prisma
RUN npx prisma generate
COPY . .
RUN npm run build

EXPOSE 3001
CMD ["sh", "-c", "npx prisma migrate deploy && npm run db:seed && npm run start:prod"]
