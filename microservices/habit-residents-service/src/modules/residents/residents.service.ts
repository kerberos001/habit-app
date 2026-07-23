import { Inject, Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class ResidentsService {
  constructor(
    private readonly db: DatabaseService,
    @Inject('AUDIT_SERVICE_CLIENT') private readonly auditClient: ClientProxy, // <--- Inyectar cliente RabbitMQ
  ) {}

  async createResident(data: {
    first_name: string;
    last_name: string;
    document_id: string;
    phone?: string;
    resident_type: string;
    user_id?: string;
  }) {
    return this.db.resident.create({
      data: {
        first_name: data.first_name,
        last_name: data.last_name,
        document_id: data.document_id,
        phone: data.phone,
        resident_type: data.resident_type,
        user_id: data.user_id || null, // Opcional, por si no tiene usuario de login aún
      },
    });
  }


  async assignResidentToUnit(data: { unit_id: string; resident_id: string }) {
    // Validar existencia previa y registrar asignación activa
    return this.db.unitResident.create({
      data: {
        unit_id: data.unit_id,
        resident_id: data.resident_id,
        is_active: true,
      },
      include: {
        unit: true,
        resident: true,
      },
    });
  }
// Actualizar datos del residente
async updateResident(
  id: string, 
  data: { first_name?: string; last_name?: string; document_id?: string; phone?: string; resident_type?: string }
) {
  const oldData = await this.db.resident.findUnique({ where: { id } });

  const newData = this.db.resident.update({
    where: { id },
    data: {
      first_name: data.first_name,
      last_name: data.last_name,
      document_id: data.document_id,
      phone: data.phone,
      resident_type: data.resident_type,
    },
  });
    console.log('insert de log')
  // 3. Emitimos el evento de auditoría de forma asíncrona (Fire-and-forget)
    this.auditClient.emit('record_audit_log', {
      entity_name: 'residents',
      entity_id: id,
      action: 'UPDATE',
      old_values: oldData,
      new_values: newData,
      user_id: 'system', 
      ip_address: null, 
    });

    return newData;

}

  
async getAllResidents(filters: { search?: string; type?: string; status?: string }) {
    const { search, type, status } = filters;
    const andConditions: any[] = [];

    // 1. Campo "Search residents..." (Búsqueda por texto parcial)
    if (search) {
      andConditions.push({
        OR: [
          { first_name: { contains: search, mode: 'insensitive' as const } },
          { last_name: { contains: search, mode: 'insensitive' as const } },
          { document_id: { contains: search, mode: 'insensitive' as const } },
          { phone: { contains: search, mode: 'insensitive' as const } },
        ],
      });
    }

    // 2. Dropdown "Type" (Filtro exacto de categoría)
    if (type) {
      andConditions.push({
        resident_type: type, // 'OWNER' o 'TENANT'
      });
    }

    // 3. Dropdown "Status" (Filtro relacional sobre vinculación a casas)
    if (status) {
      if (status.toLowerCase() === 'active') {
        // Tiene al menos una asignación de casa activa
        andConditions.push({
          units: {
            some: { is_active: true },
          },
        });
      } else if (status.toLowerCase() === 'inactive') {
        // No tiene ninguna asignación de casa activa en el sistema
        andConditions.push({
          units: {
            none: { is_active: true },
          },
        });
      }
    }

    // Si hay condiciones aplicadas, usamos AND; de lo contrario, trae todo
    const whereClause = andConditions.length > 0 ? { AND: andConditions } : {};

    return this.db.resident.findMany({
      where: whereClause,
      select: {
        id: true,
        first_name: true,
        last_name: true,
        document_id: true,
        phone: true,
        resident_type: true,
        user_id: true,
        // Incluimos las casas vinculadas para facilitar el renderizado en React
        units: {
          where: { is_active: true },
          select: {
            unit: {
              select: {
                block: true,
                house_number: true,
              },
            },
          },
        },
      },
      orderBy: [
        { first_name: 'asc' },
        { last_name: 'asc' },
      ],
    });
  }

  async deleteResident(id: string) {
    return this.db.$transaction(async (tx) => {

      const oldUnitData = await this.db.unitResident.findUnique({ where: { id } });

      this.auditClient.emit('record_audit_log', {
        entity_name: 'resident',
        entity_id: id,
        action: 'DELETE',
        old_values: oldUnitData,
        new_values: '',
        user_id: 'system', 
        ip_address: null, 
      });

      // 1. Elimina primero el historial de asignaciones a casas para evitar el fallo de FK Restrict
      await tx.unitResident.deleteMany({
        where: { resident_id: id },
      });

      const oldData = await this.db.resident.findUnique({ where: { id } });

      // 2. Elimina el registro del residente
      const delTx = tx.resident.delete({
        where: { id },
      });

      this.auditClient.emit('record_audit_log', {
        entity_name: 'resident',
        entity_id: id,
        action: 'DELETE',
        old_values: oldData,
        new_values: '',
        user_id: 'system', 
        ip_address: null, 
      });

      return delTx;

    });
  }

  // 1. CREAR ASIGNACIÓN
  async createUnitResident(data: { unit_id: string; resident_id: string; is_active?: boolean; start_date?: string }) {
    return this.db.unitResident.create({
      data: {
        unit_id: data.unit_id,
        resident_id: data.resident_id,
        is_active: data.is_active ?? true,
        start_date: data.start_date ? new Date(data.start_date) : new Date(),
      },
      include: {
        unit: true,
        resident: true,
      },
    });
  }

  // 2. CONSULTAR ASIGNACIONES
  async getAllUnitResidents(filters: { unit_id?: string; resident_id?: string; is_active?: string }) {
    const whereClause: any = {};

    if (filters.unit_id) whereClause.unit_id = filters.unit_id;
    if (filters.resident_id) whereClause.resident_id = filters.resident_id;
    if (filters.is_active !== undefined) {
      whereClause.is_active = filters.is_active === 'true';
    }

    return this.db.unitResident.findMany({
      where: whereClause,
      include: {
        unit: {
          select: {
            id: true,
            block: true,
            house_number: true,
            area_coefficient: true,
            is_habitated: true,
          },
        },
        resident: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            document_id: true,
            phone: true,
            resident_type: true,
          },
        },
      },
      orderBy: {
        start_date: 'desc',
      },
    });
  }

  // 3. ACTUALIZAR ASIGNACIÓN
  async updateUnitResident(id: string, data: { unit_id?: string; resident_id?: string; is_active?: boolean; end_date?: string }) {
    const updateData: any = {};

    if (data.unit_id) updateData.unit_id = data.unit_id;
    if (data.resident_id) updateData.resident_id = data.resident_id;
    if (data.is_active !== undefined) updateData.is_active = data.is_active;
    if (data.end_date) updateData.end_date = new Date(data.end_date);

    return this.db.unitResident.update({
      where: { id },
      data: updateData,
      include: {
        unit: true,
        resident: true,
      },
    });
  }

  // 4. ELIMINAR ASIGNACIÓN
  async deleteUnitResident(id: string) {
    return this.db.unitResident.delete({
      where: { id },
    });
  }


}