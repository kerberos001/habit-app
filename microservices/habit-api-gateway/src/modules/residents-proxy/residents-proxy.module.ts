import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ResidentsProxyController } from './residents-proxy.controller';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'RESIDENTS_SERVICE',
        transport: Transport.REDIS,
        options: {
          host: process.env.REDIS_HOST || 'localhost',
          port: 6379,
        },
      },
    ]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'TU_FIRMA_SECRETA_JWT',
    }),
  ],
  controllers: [ResidentsProxyController],
  providers: [JwtAuthGuard],
})
export class ResidentsProxyModule {}
