import { Pool } from 'pg';

// Los datos de conexión llegan por variables de entorno desde docker-compose.yml
export const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});
