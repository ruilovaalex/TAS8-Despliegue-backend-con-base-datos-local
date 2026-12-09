import express, { NextFunction, Request, Response } from 'express';
import { pool } from './db';
import { productos } from './productos';

const app = express();
app.use(express.json());

app.get('/health', async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ estado: 'ok', baseDeDatos: 'conectada' });
});

app.use('/productos', productos);

app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.message);
  const status = err.status ?? 500;
  res.status(status).json({ error: status === 500 ? 'Error del servidor' : 'Petición no válida' });
});

const puerto = Number(process.env.APP_PORT ?? 3000);
const servidor = app.listen(puerto, () => console.log(`API escuchando en el puerto ${puerto}`));

// docker compose down envía SIGTERM
process.on('SIGTERM', () => servidor.close(() => pool.end()));
