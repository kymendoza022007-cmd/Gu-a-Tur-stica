import { Body, Controller, Get, Param, ParseIntPipe, Post, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TurismoService } from './turismo.service';

@Controller()
export class TurismoController {
  constructor(private s: TurismoService) {}

  @Get('restaurantes') restaurantes() { return this.s.restaurantes(); }
  @Get('restaurantes/:id') restaurante(@Param('id', ParseIntPipe) id: number) { return this.s.restaurante(id); }
  @Get('lugares') lugares() { return this.s.lugares(); }
  @Get('lugares/:id') lugar(@Param('id', ParseIntPipe) id: number) { return this.s.lugar(id); }
  @Get('eventos') eventos() { return this.s.eventos(); }
  @Get('eventos/:id') evento(@Param('id', ParseIntPipe) id: number) { return this.s.evento(id); }
  @Get('rutas') rutas() { return this.s.rutas(); }
  @Get('emergencias') emergencias() { return this.s.emergencias(); }

  @UseGuards(JwtAuthGuard)
  @Get('favoritos') favoritos(@Request() req) { return this.s.favoritos(req.user.id); }

  @UseGuards(JwtAuthGuard)
  @Post('favoritos/toggle')
  toggle(@Request() req, @Body() b: { tipo: string; id: number }) {
    return this.s.toggleFavorito(req.user.id, b.tipo, Number(b.id));
  }
}
