import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class ResidentsService {
  constructor(private readonly db: DatabaseService) {}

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
  return this.db.resident.update({
    where: { id },
    data: {
      first_name: data.first_name,
      last_name: data.last_name,
      document_id: data.document_id,
      phone: data.phone,
      resident_type: data.resident_type,
    },
  });
}

// Actualizar asignación estructural
async updateUnitResident(
  id: string, 
  data: { unit_id?: string; resident_id?: string; is_active?: boolean }
) {
  return this.db.unitResident.update({
    where: { id },
    data: {
      unit_id: data.unit_id,
      resident_id: data.resident_id,
      is_active: data.is_active,
    },
    include: {
      unit: true,
      resident: true,
    },
  });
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
      // 1. Elimina primero el historial de asignaciones a casas para evitar el fallo de FK Restrict
      await tx.unitResident.deleteMany({
        where: { resident_id: id },
      });

      // 2. Elimina el registro del residente
      return tx.resident.delete({
        where: { id },
      });
    });
  }


}