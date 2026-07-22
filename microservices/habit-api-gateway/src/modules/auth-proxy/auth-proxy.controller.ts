import { Controller, Post, Body, Inject, HttpException, HttpStatus, Get, UseGuards } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('auth')
export class AuthProxyController {
  constructor(
    // Inyectamos el cliente TCP conectado al microservicio de autenticación
    @Inject('AUTH_SERVICE') private readonly authClient: ClientProxy,
  ) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    try {
      // Enviamos las credenciales al microservicio mediante el patrón de mensajes 'user_login'
      const response = await firstValueFrom(
        this.authClient.send({ cmd: 'user_login' }, loginDto)
      );

      if (!response.success) {
        throw new HttpException(response.message, HttpStatus.UNAUTHORIZED);
      }

      return response.data; // Retorna el token JWT y los datos del usuario al Frontend (React)
    } catch (error) {
      const serviceError = error as any;
      throw new HttpException(
        serviceError.message || 'Error interno del servidor',
        serviceError.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('permissions')
  @UseGuards(JwtAuthGuard) // Exige un token JWT válido para consultar el catálogo
  async getPermissions() {
    try {
      const response = await firstValueFrom(
        this.authClient.send({ cmd: 'get_all_permissions' }, {})
      );

      if (!response.success) {
        throw new HttpException(response.message, HttpStatus.BAD_REQUEST);
      }

      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Error al obtener el catálogo de permisos',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

}