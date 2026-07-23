import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.RMQ,
    options: {
      urls: [process.env.RABBITMQ_URL || 'amqp://localhost:5672'],
      queue: 'audit_queue', // Debe ser la misma cola que usa el API Gateway
      queueOptions: {
        durable: true,
      },
    },
  });

  await app.listen();
  console.log('[AUDIT SERVICE] 🚀 Escuchando eventos de auditoría en RabbitMQ (audit_queue)');
}
bootstrap();