import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AuthProxyController } from './auth-proxy.controller';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'AUTH_SERVICE',
        transport: Transport.REDIS,
        options: {
          // Reemplaza 'url' por estas dos líneas
          host: process.env.REDIS_HOST || 'localhost',
          port: 6379, 
        },
      },
    ]),
  ],
  controllers: [AuthProxyController],
})
export class AuthProxyModule {}