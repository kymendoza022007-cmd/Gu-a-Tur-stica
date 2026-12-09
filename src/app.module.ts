import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { TurismoModule } from './turismo/turismo.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      ...(process.env.DATABASE_URL
        ? {
            url: process.env.DATABASE_URL,
            ssl: { rejectUnauthorized: false },
          }
        : {
            host: process.env.DB_HOST || 'localhost',
            port: Number(process.env.DB_PORT) || 5444,
            username: process.env.DB_USER || 'enterprisedb',
            password: process.env.DB_PASS || 'postgres',
            database: process.env.DB_NAME || 'proyectomovil',
          }),
      synchronize: false,
    }),
    AuthModule,
    TurismoModule,
  ],
})
export class AppModule {}