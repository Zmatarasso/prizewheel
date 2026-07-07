FROM node:20-bookworm-slim

# canvas needs fontconfig plus at least one font, or all the wheel text renders as boxes
RUN apt-get update \
    && apt-get install -y --no-install-recommends fontconfig fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm ci

# copy.ts (the prize list) is gitignored — it must exist locally before building this image
COPY tsconfig.json *.ts ./
RUN npm run build

ENV NODE_ENV=production
CMD ["node", "dist/app.js"]
