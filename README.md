# TAS8 - Despliegue backend con base de datos local

CRUD de productos (Express + TypeScript) con PostgreSQL y pgAdmin, todo en Docker Compose.

Informe de la práctica: [informe.md](informe.md)

```bash
cp .env.example .env
docker compose up -d --build
```

- API: http://localhost:3000/productos
- pgAdmin: http://localhost:5050 (credenciales de ejemplo en `.env.example`)
