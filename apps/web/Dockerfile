FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install

COPY . .

EXPOSE 31103

CMD ["npm", "run", "dev", "--", "--host", "--port", "31103"]
