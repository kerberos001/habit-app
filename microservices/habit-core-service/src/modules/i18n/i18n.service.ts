import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service'; // Tu cliente Prisma/TypeORM

@Injectable()
export class I18nService {
  constructor(private readonly db: DatabaseService) {}

  async getDictionaryByLocale(locale: string) {
    // 1. Consultar todas las traducciones del idioma solicitado
    const records = await this.db.i18nDictionary.findMany({
      where: { locale },
      select: {
        key_path: true,
        translation: true,
      },
    });

    // 2. Reducir el arreglo plano a un objeto JSON estructurado: { "msg.conj.ing": "Ingreso" }
    const structuredDictionary = records.reduce((acc, record) => {
      acc[record.key_path] = record.translation;
      return acc;
    }, {} as Record<string, string>);

    return structuredDictionary;
  }
}