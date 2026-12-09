import { Module } from '@nestjs/common';
import { TurismoController } from './turismo.controller';
import { TurismoService } from './turismo.service';

@Module({ controllers: [TurismoController], providers: [TurismoService] })
export class TurismoModule {}
