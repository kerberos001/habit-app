import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { AuditService } from './audit.service';
import type { AuditLogPayload } from './audit.service';

@Controller()
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @EventPattern('record_audit_log')
  async handleRecordAuditLog(@Payload() data: AuditLogPayload) {
    try {
      await this.auditService.createLog(data);
      console.log(`✅ [AUDIT LOG GUARDADO] Acción: ${data.action} | Entidad: ${data.entity_name} | ID: ${data.entity_id}`);
    } catch (error: any) {
      console.error('❌ [AUDIT ERROR] Error al guardar el log:', error.message);
    }
  }
}