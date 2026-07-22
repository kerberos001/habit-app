import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class ConfigsService {
  constructor(private readonly db: DatabaseService) {}

  async getAllConfigs() {
    // 1. Consultar todos los registros de la tabla parametric_configs
    const records = await this.db.parametricConfig.findMany({
      select: {
        config_key: true,
        config_value: true,
      },
    });

    // 2. Transformar el arreglo plano en un objeto clave-valor para fácil lectura en React/Zustand
    // Ejemplo: { "ALICUOTA_BASE": 150.00, "MULTA_INASISTENCIA": 45.50 }
    const mappedConfigs = records.reduce((acc, record) => {
      acc[record.config_key] = Number(record.config_value); // Convertir Decimal de Prisma a Number de JS
      return acc;
    }, {} as Record<string, number>);

    return mappedConfigs;
  }
}