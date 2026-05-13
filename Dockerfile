FROM node:20-alpine

WORKDIR /app

COPY . .

ENV CI=true
ENV PNPM_CONFIG_CONFIRM_MODULES_PURGE=false

CMD ["sh", "-c", "npm install -g pnpm && pnpm install && pnpm dev"]