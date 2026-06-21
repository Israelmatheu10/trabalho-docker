# Imagem base oficial do Node (slim = menor)
FROM node:20-slim

# Diretorio de trabalho dentro do container
WORKDIR /app

# Instala dependencias primeiro (aproveita cache de camadas)
COPY package.json ./
RUN npm install --omit=dev

# Copia o restante do codigo
COPY . .

# Porta interna em que a API escuta
EXPOSE 3000

# Comando de inicializacao
CMD ["npm", "start"]
