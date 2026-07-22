import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../../database/database.service'; // Tu cliente Prisma/TypeORM
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly jwtService: JwtService,
  ) {}

  async validateAndGenerateToken(username: string, passwordPlain: string) {
    // 1. Buscar el usuario en el esquema auth con su respectivo rol
    const user = await this.db.user.findUnique({
      where: { username },
      include: { role: true },
    });

    if (!user || !user.is_active) {
      throw new UnauthorizedException('Credenciales inválidas o usuario inactivo');
    }

    // 2. Verificar la contraseña encriptada
    const isPasswordValid = await bcrypt.compare(passwordPlain, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 3. Obtener los permisos del rol para incluirlos en el flujo de seguridad
    const permissions = await this.db.rolePermission.findMany({
      where: { role_id: user.role_id },
      include: { permission: true },
    });

    // Mapear los permisos en un arreglo simple para el payload del JWT
    const userPermissions = permissions.map(p => ({
      screen: p.permission.screen_key,
      level: p.permission.access_level,
    }));

    // 4. Generar el Payload y firmar el JWT
    const payload = {
      sub: user.id,
      username: user.username,
      role: user.role.name,
      permissions: userPermissions,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        username: user.username,
        role: user.role.name,
      },
    };
  }

  async getAllPermissions() {
    // Consulta todos los permisos registrados en el esquema auth
    return this.db.permission.findMany({
      select: {
        id: true,
        screen_key: true,
        access_level: true,
      },
      orderBy: [
        { screen_key: 'asc' },
        { access_level: 'asc' },
      ],
    });
  }


}