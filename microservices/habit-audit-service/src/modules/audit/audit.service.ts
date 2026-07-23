import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

export interface AuditLogPayload {
  entity_name: string;
  entity_id: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  old_values?: any;
  new_values?: any;
  user_id?: string;
  ip_address?: string;
}

@Injectable() // <--- OBLIGATORIO para que NestJS lo reconozca como proveedor
export class AuditService {
  constructor(private readonly db: DatabaseService) {}

  async createLog(payload: AuditLogPayload) {
    return this.db.changeLog.create({
      data: {
        entity_name: payload.entity_name,
        entity_id: payload.entity_id,
        action: payload.action,
        old_values: payload.old_values ?? undefined,
        new_values: payload.new_values ?? undefined,
        user_id: payload.user_id || null,
        ip_address: payload.ip_address || null,
      },
    });
  }
}