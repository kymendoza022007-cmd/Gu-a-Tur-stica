import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

const TIPOS = ['restaurant', 'spot', 'event'];

@Injectable()
export class TurismoService {
  constructor(@InjectDataSource() private db: DataSource) {}

  restaurantes() {
    return this.db.query('SELECT id, name, photo_url, address, schedule, description FROM restaurants ORDER BY id');
  }
  async restaurante(id: number) {
    const r = await this.db.query('SELECT id, name, photo_url, address, schedule, description FROM restaurants WHERE id = $1', [id]);
    if (!r.length) throw new NotFoundException('Restaurante no encontrado');
    const platos = await this.db.query('SELECT id, name, description, photo_url, price FROM restaurant_dishes WHERE restaurant_id = $1 ORDER BY id', [id]);
    return { ...r[0], platos };
  }

  lugares() {
    return this.db.query('SELECT id, name, history, how_to_arrive, schedule, main_photo_url FROM tourist_spots ORDER BY id');
  }
  async lugar(id: number) {
    const r = await this.db.query('SELECT id, name, history, how_to_arrive, schedule, main_photo_url FROM tourist_spots WHERE id = $1', [id]);
    if (!r.length) throw new NotFoundException('Lugar no encontrado');
    const fotos = await this.db.query('SELECT id, photo_url FROM spot_photos WHERE spot_id = $1 ORDER BY id', [id]);
    return { ...r[0], fotos };
  }

  eventos() {
    return this.db.query("SELECT id, title, to_char(date, 'YYYY-MM-DD') AS date, time, cost, location, description FROM events ORDER BY events.date");
  }
  async evento(id: number) {
    const r = await this.db.query("SELECT id, title, to_char(date, 'YYYY-MM-DD') AS date, time, cost, location, description FROM events WHERE id = $1", [id]);
    if (!r.length) throw new NotFoundException('Evento no encontrado');
    return r[0];
  }

  rutas() { return this.db.query('SELECT id, title, description, steps FROM suggested_routes ORDER BY id'); }
  emergencias() { return this.db.query('SELECT id, category, name, phone_number FROM emergency_contacts ORDER BY category, id'); }

   favoritos(userId: number) {
    return this.db.query(
      `SELECT f.entity_type AS tipo, f.entity_id AS id, COALESCE(r.name, s.name, e.title) AS nombre
       FROM app_favorites f
       LEFT JOIN restaurants r ON f.entity_type = 'restaurant' AND r.id = f.entity_id
       LEFT JOIN tourist_spots s ON f.entity_type = 'spot' AND s.id = f.entity_id
       LEFT JOIN events e ON f.entity_type = 'event' AND e.id = f.entity_id
       WHERE f.user_id = $1 ORDER BY f.id`, [userId]);
  }

  async toggleFavorito(userId: number, tipo: string, id: number) {
    if (!TIPOS.includes(tipo)) throw new BadRequestException('Tipo inválido');
    const ya = await this.db.query('SELECT id FROM app_favorites WHERE user_id=$1 AND entity_type=$2 AND entity_id=$3', [userId, tipo, id]);
    if (ya.length) {
      await this.db.query('DELETE FROM app_favorites WHERE id = $1', [ya[0].id]);
      return { favorito: false };
    }
    await this.db.query(
      'INSERT INTO app_favorites (user_id, entity_type, entity_id) VALUES ($1, $2, $3)',
      [userId, tipo, id]);
    return { favorito: true };
  }
}