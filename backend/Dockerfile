FROM node:22-alpine

WORKDIR /app

# Prisma requires OpenSSL at runtime; BusyBox already provides wget for health checks.
RUN apk add --no-cache openssl

COPY package*.json ./
COPY prisma ./prisma
# Install dev deps so we can run ts-node-dev in the container
RUN npm install
RUN npx prisma generate

COPY . .

EXPOSE 4000
CMD ["npm", "run", "dev"]
