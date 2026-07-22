import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { JwtModule } from '@nestjs/jwt';
import { CoreProxyController } from './core-proxy.controller';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'CORE_SERVICE',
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
  controllers: [CoreProxyController],
  providers: [JwtAuthGuard],
})
export class CoreProxyModule {}
