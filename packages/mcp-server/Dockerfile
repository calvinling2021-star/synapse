FROM node:20-alpine
WORKDIR /app
COPY package.json ./
COPY dist ./dist
RUN npm install --omit=dev
ENV PORT=8787
EXPOSE 8787
CMD ["node", "dist/http.js"]
