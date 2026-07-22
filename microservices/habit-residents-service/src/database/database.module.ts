import { Global, Module } from '@nestjs/common';
import { DatabaseService } from './database.service';

@Global() // Vuelve el módulo disponible en todo el microservicio sin volver a importarlo
@Module({
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}