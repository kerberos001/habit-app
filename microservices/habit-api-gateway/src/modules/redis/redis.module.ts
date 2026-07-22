import { Global, Module } from '@nestjs/common';
import { RedisService } from './redis.service';

@Global() // Hace que RedisService esté disponible en todo el Gateway sin tener que volver a importar este módulo
@Module({
  providers: [RedisService],
  exports: [RedisService], // Permite que otros componentes (como los Guards de seguridad) usen Redis
})
export class RedisModule {}