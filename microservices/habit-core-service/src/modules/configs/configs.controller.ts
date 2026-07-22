import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { ConfigsService } from './configs.service';

@Controller()
export class ConfigsController {
  constructor(private readonly configsService: ConfigsService) {}

  @MessagePattern({ cmd: 'get_parametric_configs' })
  async handleGetConfigs() {
    try {
      const configs = await this.configsService.getAllConfigs();
      return { success: true, data: configs };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }
}