import { Module } from '@nestjs/common';
import { ResidentsController } from './modules/residents/residents.controller';
import { ResidentsService } from './modules/residents/residents.service';
import { UnitsController } from './modules/units/units.controller';
import { UnitsService } from './modules/units/units.service';
import { DatabaseModule } from './database/database.module';
import { RabbitmqModule } from './modules/rabbitmq/rabbitmq.module';

@Module({
  imports: [DatabaseModule, RabbitmqModule],
  controllers: [ResidentsController, UnitsController],
  providers: [ResidentsService, UnitsService],
})
export class AppModule {}
