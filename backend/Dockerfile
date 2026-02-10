FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# TypeORM setup commands if needed (e.g. build)

EXPOSE 5005

CMD ["sh", "-c", "npm run db:create && npm run migration:run && npm run dev"]
