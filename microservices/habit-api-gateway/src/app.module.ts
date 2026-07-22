import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt'; // 1. Importa el módulo JWT
import { AuthProxyModule } from './modules/auth-proxy/auth-proxy.module';
import { CoreProxyModule } from './modules/core-proxy/core-proxy.module';
import { RedisModule } from './modules/redis/redis.module';
import { ResidentsProxyModule } from './modules/residents-proxy/residents-proxy.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // 2. Registra el JwtModule de forma global en la aplicación
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'SuperSecretKey123',
      signOptions: { expiresIn: '1d' },
    }),
    AuthProxyModule,
    CoreProxyModule,
    ResidentsProxyModule,
    RedisModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}