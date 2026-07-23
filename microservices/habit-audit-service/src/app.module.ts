import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { AuditModule } from './modules/audit/audit.module';

@Module({
  imports: [DatabaseModule, AuditModule],
})
export class AppModule {}