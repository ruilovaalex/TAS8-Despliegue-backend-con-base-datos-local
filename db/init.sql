CREATE TABLE IF NOT EXISTS productos (
  id        SERIAL PRIMARY KEY,
  nombre    VARCHAR(100)  NOT NULL,
  precio    NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
  stock     INTEGER       NOT NULL CHECK (stock >= 0),
  creado_en TIMESTAMPTZ   NOT NULL DEFAULT now()
);

INSERT INTO productos (nombre, precio, stock) VALUES
  ('Teclado mecánico', 45.50, 12),
  ('Mouse inalámbrico', 18.99, 30);
