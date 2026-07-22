import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class UnitsService {
  constructor(private readonly db: DatabaseService) {}

  async create(data: { block: string; house_number: string; area_coefficient: number }) {
    return this.db.residentialUnit.create({
      data: {
        block: data.block,
        house_number: data.house_number,
        area_coefficient: data.area_coefficient,
      },
    });
  }

  async update(id: string, data: { block?: string; house_number?: string; area_coefficient?: number; is_habitated?: boolean }) {
  return this.db.residentialUnit.update({
    where: { id },
    data: {
      block: data.block,
      house_number: data.house_number,
      area_coefficient: data.area_coefficient,
      is_habitated: data.is_habitated,
    },
  });
}


async delete(id: string) {
    return this.db.$transaction(async (tx) => {
      // 1. Elimina las asignaciones vinculadas en unit_residents
      await tx.unitResident.deleteMany({
        where: { unit_id: id },
      });

      // 2. Elimina la casa/unidad residencial
      return tx.residentialUnit.delete({
        where: { id },
      });
    });
  }



  async getAllUnits(filters: { search?: string; }) {
      const { search } = filters;
      const andConditions: any[] = [];

      // 1. Campo "Search residents..." (Búsqueda por texto parcial)
      if (search) {
        andConditions.push({
          OR: [
            { block: { contains: search, mode: 'insensitive' as const } },
            { house_number: { contains: search, mode: 'insensitive' as const } },          
          ],
        });
      }

      // Si hay condiciones aplicadas, usamos AND; de lo contrario, trae todo
      const whereClause = andConditions.length > 0 ? { AND: andConditions } : {};

      return this.db.residentialUnit.findMany({
        where: whereClause,
        select: {
          id: true,
          block: true,
          house_number: true,
          area_coefficient: true,
          is_habitated: true,
          // Incluimos las casas vinculadas para facilitar el renderizado en React
          unit_residents: {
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
          { house_number: 'asc' },
        ],
      });
    }
  
}