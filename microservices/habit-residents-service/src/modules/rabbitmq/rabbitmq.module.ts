import { Global, Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Global() // Lo hace disponible en todo el microservicio
@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'AUDIT_SERVICE_CLIENT', // Nombre del token de inyección
        transport: Transport.RMQ,
        options: {
          urls: [process.env.RABBITMQ_URL || 'amqp://localhost:5672'],
          queue: 'audit_queue', // Debe ser la misma cola que escucha audit-service
          queueOptions: {
            durable: true,
          },
        },
      },
    ]),
  ],
  exports: [ClientsModule], // Exportamos para que los demás módulos puedan usar el cliente
})
export class RabbitmqModule {}