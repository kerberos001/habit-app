import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client!: RedisClientType;

  async onModuleInit() {
    // Usamos localhost por defecto si corres el proyecto con 'npm start'
    this.client = createClient({ 
      url: process.env.REDIS_URL || 'redis://localhost:6379' 
    });
    
    // OBLIGATORIO: Escuchar errores para evitar que Node lance un 'Unhandled error' y muera
    this.client.on('error', (err) => {
      console.error('Error en el socket de Redis:', err.message);
    });

    try {
      await this.client.connect();
      console.log('Conexión con Redis establecida con éxito.');
    } catch (error) {
      console.error('No se pudo conectar a Redis al arrancar. Verifica que el contenedor esté encendido.');
    }
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.disconnect();
    }
  }

  async isTokenRevoked(tokenId: string): Promise<boolean> {
    try {
      const result = await this.client.get(tokenId);
      return !!result;
    } catch {
      return false; // Si Redis falla, por seguridad manejamos la validación del token
    }
  }
}