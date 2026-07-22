import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.REDIS, // Cambiado de TCP a REDIS
    options: {
          // Reemplaza 'url' por estas dos líneas
          host: process.env.REDIS_HOST || 'localhost',
          port: 6379, 
    },
  });

  await app.listen();
  console.log('[RESIDENTS SERVICE] Escuchando comandos REDIS en puerto: 6379');
}
bootstrap();