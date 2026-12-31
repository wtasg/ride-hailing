FROM node:22.24.0-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

EXPOSE 31103

CMD ["npm", "run", "dev", "--", "--host", "--port", "31103"]
