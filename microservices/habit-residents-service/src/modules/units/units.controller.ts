import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UnitsService } from './units.service';

@Controller()
export class UnitsController {
  constructor(private readonly unitsService: UnitsService) {}

  @MessagePattern({ cmd: 'create_residential_unit' })
  async handleCreateUnit(@Payload() data: any) {
    try {
      const unit = await this.unitsService.create(data);
      return { success: true, data: unit };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  // Agrega este manejador TCP a tu clase UnitsController
  @MessagePattern({ cmd: 'update_residential_unit' })
  async handleUpdateUnit(@Payload() payload: { id: string; data: any }) {
    try {
      const unit = await this.unitsService.update(payload.id, payload.data);
      return { success: true, data: unit };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  @MessagePattern({ cmd: 'delete_residential_unit' })
  async handleDeleteUnit(@Payload() payload: { id: string }) {
    try {
      const result = await this.unitsService.delete(payload.id);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  @MessagePattern({ cmd: 'get_all_units' })
  async handleGetAllResidents(
    @Payload() payload: { search?: string; }
  ) {
    try {
      const residents = await this.unitsService.getAllUnits(payload);
      return { success: true, data: residents };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }
  
}