import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ResidentsService } from './residents.service';

@Controller()
export class ResidentsController {
  constructor(private readonly residentsService: ResidentsService) {}

  @MessagePattern({ cmd: 'create_resident' })
  async handleCreateResident(@Payload() data: any) {
    try {
      const resident = await this.residentsService.createResident(data);
      return { success: true, data: resident };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  @MessagePattern({ cmd: 'assign_resident_to_unit' })
  async handleAssignResident(@Payload() data: any) {
    try {
      const unit_residents = await this.residentsService.assignResidentToUnit(data);
      return { success: true, data: unit_residents };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }


  @MessagePattern({ cmd: 'update_resident' })
  async handleUpdateResident(@Payload() payload: { id: string; data: any }) {
    try {
      const resident = await this.residentsService.updateResident(payload.id, payload.data);
      return { success: true, data: resident };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }


@MessagePattern({ cmd: 'get_all_residents' })
  async handleGetAllResidents(
    @Payload() payload: { search?: string; type?: string; status?: string }
  ) {
    try {
      const residents = await this.residentsService.getAllResidents(payload);
      return { success: true, data: residents };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  @MessagePattern({ cmd: 'delete_resident' })
  async handleDeleteResident(@Payload() payload: { id: string }) {
    try {
      const result = await this.residentsService.deleteResident(payload.id);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  @MessagePattern({ cmd: 'create_unit_resident' })
  async handleCreateUnitResident(@Payload() data: any) {
    try {
      console.log('create_unit_resident')
      const result = await this.residentsService.createUnitResident(data);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  @MessagePattern({ cmd: 'get_all_unit_residents' })
  async handleGetAllUnitResidents(@Payload() payload: any) {
    try {
      const result = await this.residentsService.getAllUnitResidents(payload);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  @MessagePattern({ cmd: 'update_unit_resident' })
  async handleUpdateUnitResident(@Payload() payload: { id: string; data: any }) {
    try {
      console.log('update_unit_resident')
      const result = await this.residentsService.updateUnitResident(payload.id, payload.data);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  @MessagePattern({ cmd: 'delete_unit_resident' })
  async handleDeleteUnitResident(@Payload() payload: { id: string }) {
    try {
      const result = await this.residentsService.deleteUnitResident(payload.id);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }


}