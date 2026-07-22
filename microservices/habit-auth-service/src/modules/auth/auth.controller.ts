import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AuthService } from './auth.service';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Escucha el patrón enviado desde el API Gateway
  @MessagePattern({ cmd: 'user_login' })
  async handleLogin(@Payload() data: any) {
    try {
      const result = await this.authService.validateAndGenerateToken(data.username, data.password);
      return { success: true, data: result };
    } catch (error) {
      const serviceError = error as any;
      return { success: false, message: serviceError.message };
    }
  }

  @MessagePattern({ cmd: 'get_all_permissions' })
  async handleGetAllPermissions() {
    try {
      const permissions = await this.authService.getAllPermissions();
      return { success: true, data: permissions };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

}