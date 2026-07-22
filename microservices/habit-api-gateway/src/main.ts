import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ==========================================
  // CONFIGURACIÓN DE CORS
  // ==========================================
  app.enableCors({
    // Permite el acceso solo desde la URL de tu Frontend React (obtenida de las variables de entorno)
    origin: process.env.FRONTEND_URL || 'http://localhost:5173', 
    
    // Métodos HTTP permitidos para la aplicación
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    
    // Cabeceras permitidas en las peticiones
    allowedHeaders: 'Content-Type, Accept, Authorization',
    
    // Permite el envío de cookies, tokens de sesión o cabeceras de autorización
    credentials: true,
  });

  // Configuración global de validación de DTOs (necesario para el LoginDto)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`API Gateway escuchando en el puerto ${port}`);
}
bootstrap();