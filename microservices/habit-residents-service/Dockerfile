# ==========================================
# ETAPA 1: Compilación (Build)
# ==========================================
FROM node:22-alpine AS builder

WORKDIR /usr/src/app

# Copiar archivos de definición de dependencias
COPY package*.json ./

# Instalar todas las dependencias (incluyendo las de desarrollo para compilar)
RUN npm ci

# Copiar el código fuente y archivos de configuración del proyecto
COPY . .

# Compilar el proyecto TypeScript a JavaScript (genera la carpeta /dist)
RUN npm run build

# Eliminar las dependencias de desarrollo para dejar solo las de producción
RUN npm prune --production

# ==========================================
# ETAPA 2: Ejecución (Production)
# ==========================================
FROM node:22-alpine AS production

WORKDIR /usr/src/app

# Definir variable de entorno para optimizaciones de Node.js
ENV NODE_ENV=production

# Copiar las dependencias de producción y el código compilado desde la etapa anterior
COPY --from=builder /usr/src/app/package*.json ./
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist

# Ejecutar el contenedor con un usuario sin privilegios de root por seguridad
USER node

# Cambia este puerto según el servicio (Ej: Gateway: 3000, Auth: 5001, Core: 5002, )
EXPOSE 5003

# Comando para arrancar el microservicio
CMD ["node", "dist/main"]