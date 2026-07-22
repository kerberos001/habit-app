import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { I18nController } from './modules/i18n/i18n.controller';
import { I18nService } from './modules/i18n/i18n.service';
import { ConfigsService } from './modules/configs/configs.service';
import { ConfigsController } from './modules/configs/configs.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [I18nController, ConfigsController],
  providers: [I18nService, ConfigsService],
})
export class AppModule {}