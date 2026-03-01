FROM node:18-bullseye-slim

WORKDIR /app

# Use Chinese mirror for faster and more reliable package downloads
RUN sed -i 's/deb.debian.org/mirrors.aliyun.com/g' /etc/apt/sources.list.d/debian.sources 2>/dev/null || \
    sed -i 's/deb.debian.org/mirrors.aliyun.com/g' /etc/apt/sources.list

# Install wget with retry logic for network issues
RUN for i in 1 2 3; do \
    apt-get update && \
    apt-get install -y --no-install-recommends wget && \
    rm -rf /var/lib/apt/lists/* && \
    break || sleep 10; \
    done

COPY package*.json ./
COPY prisma ./prisma
# Install dev deps so we can run ts-node-dev in the container
RUN npm install
RUN npx prisma generate

COPY . .

EXPOSE 4000
CMD ["npm", "run", "dev"]
