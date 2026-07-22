import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';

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
  console.log('Microservicio de Autenticación conectado y escuchando vía Redis Pub/Sub puerto: 6379 ');  
}
bootstrap();