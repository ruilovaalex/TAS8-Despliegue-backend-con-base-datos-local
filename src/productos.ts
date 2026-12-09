import { Router } from 'express';
import { pool } from './db';

export const productos = Router();

function leerProducto(body: unknown) {
  const { nombre, precio, stock } = (body ?? {}) as Record<string, unknown>;
  if (typeof nombre !== 'string' || !nombre.trim()) return null;
  if (typeof precio !== 'number' || precio < 0) return null;
  if (!Number.isInteger(stock) || (stock as number) < 0) return null;
  return [nombre.trim(), precio, stock];
}

productos.param('id', (_req, res, next, id) => {
  if (!/^\d{1,9}$/.test(id)) return res.status(400).json({ error: 'id no válido' });
  next();
});

const DATOS_INVALIDOS = { error: 'Se requiere nombre (texto), precio (>= 0) y stock (entero >= 0)' };
const NO_EXISTE = { error: 'Producto no encontrado' };

productos.get('/', async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM productos ORDER BY id');
  res.json(rows);
});

productos.get('/:id', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM productos WHERE id = $1', [req.params.id]);
  if (!rows[0]) return res.status(404).json(NO_EXISTE);
  res.json(rows[0]);
});

productos.post('/', async (req, res) => {
  const datos = leerProducto(req.body);
  if (!datos) return res.status(400).json(DATOS_INVALIDOS);
  const { rows } = await pool.query(
    'INSERT INTO productos (nombre, precio, stock) VALUES ($1, $2, $3) RETURNING *',
    datos,
  );
  res.status(201).json(rows[0]);
});

productos.put('/:id', async (req, res) => {
  const datos = leerProducto(req.body);
  if (!datos) return res.status(400).json(DATOS_INVALIDOS);
  const { rows } = await pool.query(
    'UPDATE productos SET nombre = $1, precio = $2, stock = $3 WHERE id = $4 RETURNING *',
    [...datos, req.params.id],
  );
  if (!rows[0]) return res.status(404).json(NO_EXISTE);
  res.json(rows[0]);
});

productos.delete('/:id', async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM productos WHERE id = $1', [req.params.id]);
  if (!rowCount) return res.status(404).json(NO_EXISTE);
  res.sendStatus(204);
});
