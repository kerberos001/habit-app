import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { RolesModule } from './modules/roles/roles.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DatabaseModule, // Carga la conexión global a Prisma/PostgreSQL
    AuthModule,     // Maneja el endpoint interno TCP 'user_login'
    RolesModule,    // Maneja la gestión de roles (futura expansión)
    UsersModule,    // Maneja el CRUD de usuarios (futura expansión)
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}