# 1. Imagen base de Node
FROM node:20-alpine

# 2. Carpeta de trabajo dentro del contenedor
WORKDIR /app

# 3. Copiar archivos de dependencias
COPY package*.json ./

# 4. Instalar librerías
RUN npm install

# 5. Copiar el resto del código
COPY . .

# 6. Exponer el puerto (el mismo que tienes en tu .env)
EXPOSE 4000

# 7. Comando para arrancar
CMD ["npm", "run", "dev"]