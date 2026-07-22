import { Controller, Post, Body, Inject, UseGuards, HttpException, HttpStatus, Patch, Param, Get, Query, Delete } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('residents')
@UseGuards(JwtAuthGuard) // Todo el módulo requiere token firmado
export class ResidentsProxyController {
  constructor(
    @Inject('RESIDENTS_SERVICE') private readonly residentsClient: ClientProxy,
  ) {}

  @Post('units')
  async createUnit(@Body() data: { tower: string; unit_number: string; area_coefficient: number }) {
    try {
      const response = await firstValueFrom(
        this.residentsClient.send({ cmd: 'create_residential_unit' }, data)
      );
      if (!response.success) throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
      return response.data;
    } catch (error: any) {
      throw new HttpException(error.message || 'Error', error.status || 500);
    }
  }

  @Post('assign')
  async assignResident(@Body() data: { unit_id: string; resident_id: string }) {
    try {
      const response = await firstValueFrom(
        this.residentsClient.send({ cmd: 'assign_resident_to_unit' }, data)
      );
      if (!response.success) throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
      return response.data;
    } catch (error: any) {
      throw new HttpException(error.message || 'Error', error.status || 500);
    }
  }

  @Post()
  async createResident(
    @Body() data: { 
      first_name: string; 
      last_name: string; 
      document_id: string; 
      phone?: string; 
      resident_type: 'OWNER' | 'TENANT';
      user_id?: string;
    }
  ) {
    try {
      const response = await firstValueFrom(
        this.residentsClient.send({ cmd: 'create_resident' }, data)
      );
      if (!response.success) throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
      return response.data;
    } catch (error: any) {
      throw new HttpException(error.message || 'Error al crear el residente', error.status || 500);
    }
  }

  // 1. ACTUALIZAR UNIDAD (CASA)
@Patch('units/:id')
async updateUnit(
  @Param('id') id: string, 
  @Body() data: { block?: string; house_number?: string; area_coefficient?: number; is_habitated?: boolean }
) {
  try {
    const response = await firstValueFrom(
      this.residentsClient.send({ cmd: 'update_residential_unit' }, { id, data })
    );
    if (!response.success) throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
    return response.data;
  } catch (error: any) {
    throw new HttpException(error.message || 'Error al actualizar casa', error.status || 500);
  }
}

// 2. ACTUALIZAR RESIDENTE
@Patch(':id')
async updateResident(
  @Param('id') id: string,
  @Body() data: { first_name?: string; last_name?: string; document_id?: string; phone?: string; resident_type?: string }
) {
  try {
    const response = await firstValueFrom(
      this.residentsClient.send({ cmd: 'update_resident' }, { id, data })
    );
    if (!response.success) throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
    return response.data;
  } catch (error: any) {
    throw new HttpException(error.message || 'Error al actualizar residente', error.status || 500);
  }
}


@Get()
  async getAllResidents(
    @Query('search') search?: string,
    @Query('type') type?: string,
    @Query('status') status?: string, // 'active' o 'inactive'
  ) {
    try {
      const response = await firstValueFrom(
        this.residentsClient.send({ cmd: 'get_all_residents' }, { search, type, status })
      );
      if (!response.success) throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Error al filtrar residentes',
        error.status || 500,
      );
    }
  }

  @Delete(':id')
  async deleteResident(@Param('id') id: string) {
    try {
      const response = await firstValueFrom(
        this.residentsClient.send({ cmd: 'delete_resident' }, { id })
      );
      if (!response.success) throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Error al eliminar el residente',
        error.status || 500,
      );
    }
  }

  // --- Endpoint para eliminar una unidad residencial (Casa) ---
  @Delete('units/:id')
  async deleteUnit(@Param('id') id: string) {
    try {
      const response = await firstValueFrom(
        this.residentsClient.send({ cmd: 'delete_residential_unit' }, { id })
      );
      if (!response.success) throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Error al eliminar la unidad residencial',
        error.status || 500,
      );
    }
  }

  @Get('units')
  async getAllUnits(@Query('search') search?: string) {
    try {
      const response = await firstValueFrom(
        this.residentsClient.send({ cmd: 'get_all_units' }, { search })
      );
      if (!response.success) throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Error al filtrar units',
        error.status || 500,
      );
    }
  }

  // 1. CREAR ASIGNACIÓN
  @Post('assignments')
  async createAssignment(
    @Body() data: { unit_id: string; resident_id: string; is_active?: boolean; start_date?: string }
  ) {
    try {
      const response = await firstValueFrom(
        this.residentsClient.send({ cmd: 'create_unit_resident' }, data)
      );
      if (!response.success) throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
      return response.data;
    } catch (error: any) {
      throw new HttpException(error.message || 'Error al crear asignación', error.status || 500);
    }
  }

  // 2. CONSULTAR ASIGNACIONES (Con opción a filtrar por casa, residente o estado)
  @Get('assignments')
  async getAssignments(
    @Query('unit_id') unit_id?: string,
    @Query('resident_id') resident_id?: string,
    @Query('is_active') is_active?: string,
  ) {
    try {
      const response = await firstValueFrom(
        this.residentsClient.send({ cmd: 'get_all_unit_residents' }, { unit_id, resident_id, is_active })
      );
      if (!response.success) throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
      return response.data;
    } catch (error: any) {
      throw new HttpException(error.message || 'Error al obtener asignaciones', error.status || 500);
    }
  }

  // 3. ACTUALIZAR ASIGNACIÓN
  @Patch('assignments/:id')
  async updateAssignment(
    @Param('id') id: string,
    @Body() data: { unit_id?: string; resident_id?: string; is_active?: boolean; end_date?: string }
  ) {
    try {
      const response = await firstValueFrom(
        this.residentsClient.send({ cmd: 'update_unit_resident' }, { id, data })
      );
      if (!response.success) throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
      return response.data;
    } catch (error: any) {
      throw new HttpException(error.message || 'Error al actualizar asignación', error.status || 500);
    }
  }

  // 4. ELIMINAR ASIGNACIÓN
  @Delete('assignments/:id')
  async deleteAssignment(@Param('id') id: string) {
    try {
      const response = await firstValueFrom(
        this.residentsClient.send({ cmd: 'delete_unit_resident' }, { id })
      );
      if (!response.success) throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
      return response.data;
    } catch (error: any) {
      throw new HttpException(error.message || 'Error al eliminar asignación', error.status || 500);
    }
  }


}