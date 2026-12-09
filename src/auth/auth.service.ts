import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { LoginDto, RegistroDto } from './dto';

@Injectable()
export class AuthService {
  constructor(@InjectDataSource() private db: DataSource, private jwt: JwtService) {}

  private respuesta(u: any) {
    const token = this.jwt.sign({ sub: u.id, email: u.email });
    return { token, usuario: { id: u.id, name: u.name, email: u.email } };
  }

  async registro(dto: RegistroDto) {
    const email = dto.email.toLowerCase();
    const ya = await this.db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (ya.length) throw new ConflictException('Ese correo ya está registrado');
    const hash = await bcrypt.hash(dto.password, 10);
    // la tabla users no tiene autoincremento: se calcula el siguiente id
    const r = await this.db.query(
      `INSERT INTO users (id, name, email, password)
       VALUES ((SELECT COALESCE(MAX(id), 0) + 1 FROM users), $1, $2, $3) RETURNING id, name, email`,
      [dto.nombre, email, hash],
    );
    return this.respuesta(r[0]);
  }

  async login(dto: LoginDto) {
    const r = await this.db.query('SELECT * FROM users WHERE email = $1', [dto.email.toLowerCase()]);
    const u = r[0];
    if (!u) throw new UnauthorizedException('Correo o contraseña incorrectos');
    let ok = false;
    if (u.password.startsWith('$2')) ok = await bcrypt.compare(dto.password, u.password);
    else if (u.password === dto.password) {
      ok = true; // usuario antiguo con clave en texto plano: se cifra al entrar
      await this.db.query('UPDATE users SET password = $1 WHERE id = $2', [await bcrypt.hash(dto.password, 10), u.id]);
    }
    if (!ok) throw new UnauthorizedException('Correo o contraseña incorrectos');
    return this.respuesta(u);
  }

  async perfil(id: number) {
    const r = await this.db.query('SELECT id, name, email, created_at FROM users WHERE id = $1', [id]);
    return r[0];
  }
}
