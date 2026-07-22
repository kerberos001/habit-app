import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { I18nService } from './i18n.service';

@Controller()
export class I18nController {
  constructor(private readonly i18nService: I18nService) {}

  @MessagePattern({ cmd: 'get_i18n_dictionary' })
  async handleGetLabels(@Payload() data: { locale: string }) {
    try {
      const dictionary = await this.i18nService.getDictionaryByLocale(data.locale);
      return { success: true, data: dictionary };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }
}