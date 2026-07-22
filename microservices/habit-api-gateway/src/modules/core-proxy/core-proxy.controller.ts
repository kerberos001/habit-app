import { Controller, Get, Query, Inject, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('core')
export class CoreProxyController {
  constructor(
    @Inject('CORE_SERVICE') private readonly coreClient: ClientProxy,
  ) {}

  @Get('i18n')
  @UseGuards(JwtAuthGuard) // Protege este endpoint con la firma del token
  async getLabels(@Query('locale') locale: string) {
    const selectedLocale = locale || 'es';

    try {
      const response = await firstValueFrom(
        this.coreClient.send({ cmd: 'get_i18n_dictionary' }, { locale: selectedLocale })
      );

      if (!response.success) {
        throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
      }

      return response.data; // Devuelve el JSON estructurado de etiquetas a React
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Error al obtener el diccionario',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('configs')
  @UseGuards(JwtAuthGuard) // Protege el endpoint exigiendo el token JWT válido
  async getParametricConfigs() {
    try {
      const response = await firstValueFrom(
        this.coreClient.send({ cmd: 'get_parametric_configs' }, {})
      );

      if (!response.success) {
        throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
      }

      return response.data; // Retorna el mapa de configuraciones al Frontend
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Error al obtener las configuraciones paramétricas',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }


}