# 1. Título

Práctica 8: Despliegue backend con base de datos local

Estudiante: Wilmer Alexander Ruilova Merchan  
Materia: Tendencias Tecnológicas  
Docente: Marco Guaman  
Fecha: 8 de diciembre de 2026

## 2. Tiempo de duración

Desarrollo del backend, configuración de Docker y comprobaciones: aproximadamente 30 minutos. Este tiempo no incluye la revisión del informe ni la grabación del audio.

## 3. Fundamentos

Un backend es la parte de una aplicación que recibe peticiones, aplica reglas y guarda los datos. En esta práctica se creó una API con Express y TypeScript que hace las cuatro operaciones CRUD (crear, leer, actualizar y borrar) sobre una tabla llamada `productos`.

PostgreSQL es un sistema de base de datos relacional. pgAdmin es una aplicación web para administrarlo: permite ver las bases, las tablas y los registros sin usar la terminal.

Docker Compose describe varios contenedores en un solo archivo y los levanta con un comando. Los contenedores de una misma red se encuentran por el nombre del servicio, por eso el backend y pgAdmin se conectan al host `postgres` y no a `localhost`. Los volúmenes guardan los datos fuera del contenedor, así no se pierden al eliminarlo.

El archivo `.env` reúne las variables de entorno, como usuarios, contraseñas y puertos. Compose las lee y las entrega a cada servicio, sin escribirlas dentro del código.

La construcción multi-etapa (multi-stage build) usa varios `FROM` en un mismo Dockerfile. Cada etapa parte de una imagen y puede copiar archivos de una etapa anterior con `COPY --from`. Solo la última etapa forma la imagen final. De esta manera las herramientas necesarias para compilar, como TypeScript, no llegan a producción. Esto reduce el tamaño de la imagen, deja menos programas expuestos y permite compilar sin instalar nada en la computadora. Además, Docker guarda en caché cada capa: si no cambian los archivos `package*.json`, no vuelve a instalar las dependencias.

<img src="capturas/01-api-productos.png" width="800" alt="Respuesta de la API con la lista de productos">

Figura 1. La API devuelve en formato JSON los productos guardados en PostgreSQL.

## 4. Conocimientos previos

- Usar la terminal y comandos básicos de Docker.
- Entender los métodos HTTP y el formato JSON.
- Conocer SQL básico y JavaScript.

## 5. Objetivos a alcanzar

- Levantar PostgreSQL y pgAdmin con volúmenes y una red propia.
- Crear un backend con CRUD de una tabla.
- Construir la imagen del backend y ejecutarla como un servicio de Compose.
- Aplicar un Dockerfile multi-etapa y comparar el tamaño con uno de una sola etapa.

## 6. Equipo necesario

Computadora con Windows, Docker 29.9.2, Docker Compose 5.6.1, Node.js 24.16.0 y navegador web. En los contenedores se usaron Node 22.23.5, PostgreSQL 17.12 y la imagen `dpage/pgadmin4:latest`.

## 7. Material de apoyo

Indicaciones de TAS8 en el EVA, plantilla de informe del docente y documentación oficial de Docker, PostgreSQL, pgAdmin y Express.

## 8. Procedimiento

### Paso 1. Crear el backend

Se creó el proyecto y se instalaron las dependencias:

```bash
npm install express@5 pg@8
npm install -D typescript@5 @types/express@5 @types/pg@8 @types/node@22
npm run build
```

El código quedó en [src/index.ts](src/index.ts), [src/db.ts](src/db.ts) y [src/productos.ts](src/productos.ts). Las consultas usan parámetros (`$1`, `$2`) para evitar inyección SQL.

| Método | Ruta | Acción |
|---|---|---|
| GET | `/health` | Comprobar la conexión con la base |
| GET | `/productos` | Listar |
| GET | `/productos/:id` | Consultar uno |
| POST | `/productos` | Crear |
| PUT | `/productos/:id` | Actualizar |
| DELETE | `/productos/:id` | Borrar |

La tabla se crea sola la primera vez con [db/init.sql](db/init.sql).

### Paso 2. Definir las variables de entorno

Se creó [.env.example](.env.example) y se copió como `.env`, que no se sube al repositorio:

```bash
cp .env.example .env
```

En el equipo ya había un PostgreSQL usando el puerto 5432, por lo que el contenedor se publicó en el 5433.

### Paso 3. Configurar los servicios

Se creó [docker-compose.yml](docker-compose.yml) con:

- Tres servicios: `postgres`, `pgadmin` y `backend`.
- Dos volúmenes: `pgdata` y `pgadmin-data`.
- Una red `tas8-net` de tipo bridge.
- Un `healthcheck` en PostgreSQL, para que los otros servicios esperen a que la base esté lista.

El archivo [pgadmin/servers.json](pgadmin/servers.json) registra el servidor en pgAdmin automáticamente.

### Paso 4. Crear la imagen del backend

Primero se escribió [Dockerfile.simple](Dockerfile.simple), de una sola etapa, y luego [Dockerfile](Dockerfile), multi-etapa:

- **`build`**: instala todas las dependencias y compila TypeScript.
- **`deps`**: instala solo las dependencias de producción.
- **`final`**: copia `node_modules` y `dist`, y ejecuta la aplicación con el usuario `node`.

La imagen base fue `node:22-alpine` por ser una versión ligera. El archivo [.dockerignore](.dockerignore) evita enviar `node_modules`, `.env` y las capturas.

### Paso 5. Levantar los contenedores

```bash
docker compose up -d --build
docker compose ps
```

PostgreSQL quedó en estado `healthy` y después iniciaron pgAdmin y el backend.

### Paso 6. Verificar pgAdmin

Se abrió `http://localhost:5050`, se inició sesión con las credenciales del `.env` y se escribió la contraseña de la base en el servidor **PostgreSQL TAS8**.

<img src="capturas/02-pgadmin-conexion.png" width="800" alt="pgAdmin conectado a PostgreSQL mostrando la tabla productos">

Figura 2. pgAdmin conectado al servidor, con la base `tas8db` y la tabla `productos`.

### Paso 7. Probar el CRUD

Se ejecutó [probar-crud.sh](probar-crud.sh) desde Git Bash, sobre una base recién creada:

```bash
sh probar-crud.sh
```

La salida completa está en [capturas/crud.txt](capturas/crud.txt). Se obtuvieron los códigos 200, 201 y 204 en las operaciones correctas, 404 para un producto borrado y 400 para datos incorrectos.

<img src="capturas/03-pgadmin-datos.png" width="800" alt="Registros de la tabla productos en pgAdmin">

Figura 3. pgAdmin muestra los cambios hechos desde la API: el producto 2 se borró y el 3 se creó y actualizó.

### Paso 8. Comprobar la persistencia

```bash
docker compose down
docker volume ls --filter name=tas8
docker compose up -d
```

Los dos volúmenes se conservaron y los productos seguían guardados ([capturas/persistencia.txt](capturas/persistencia.txt)).

### Paso 9. Comparar las imágenes

```bash
docker build -f Dockerfile.simple -t tas8-backend:simple .
docker images tas8-backend
```

| Medida | Una etapa | Multi-etapa |
|---|---|---|
| Tamaño en disco | 296 MB | 245 MB |
| Tamaño del contenido | 73.9 MB | 62.2 MB |
| Carpeta `/app` | 31.2 MB | 5.2 MB |
| Código fuente y TypeScript | Incluidos | No incluidos |
| Usuario | root | node |

La imagen base `node:22-alpine` ocupa 239 MB, por eso la diferencia se nota sobre todo en la carpeta de la aplicación. Los datos están en [capturas/estado.txt](capturas/estado.txt).

## 9. Resultados

| Comprobación | Resultado |
|---|---|
| Servicios | PostgreSQL, pgAdmin y backend en ejecución |
| Red y volúmenes | `tas8_tas8-net`, `tas8_pgdata` y `tas8_pgadmin-data` creados |
| Conexión de pgAdmin | Correcta con el host `postgres` |
| Conexión del backend | `/health` responde `baseDeDatos: conectada` |
| CRUD | Crear, leer, actualizar y borrar funcionan |
| Persistencia | Los datos se mantienen después de `docker compose down` |
| Multi-etapa | Imagen 51 MB más pequeña y sin herramientas de desarrollo |

Durante las pruebas pgAdmin no mostró el servidor registrado porque el contenedor se detuvo antes de terminar su primer inicio, y `servers.json` solo se carga en ese momento. Se solucionó eliminando el contenedor y el volumen de pgAdmin y volviéndolo a crear:

```bash
docker compose rm -sf pgadmin
docker volume rm tas8_pgadmin-data
docker compose up -d pgadmin
```

La práctica permitió desplegar una aplicación completa en un entorno local con un solo comando, manteniendo los datos y separando la compilación de la ejecución.

## 10. Bibliografía

- Docker, Inc. (s. f.). *Multi-stage builds*. https://docs.docker.com/build/building/multi-stage/
- Docker, Inc. (s. f.). *Compose file reference*. https://docs.docker.com/reference/compose-file/
- Docker Official Images. (s. f.). *Postgres*. https://hub.docker.com/_/postgres
- pgAdmin Development Team. (s. f.). *Container deployment*. https://www.pgadmin.org/docs/pgadmin4/latest/container_deployment.html
- OpenJS Foundation. (s. f.). *Express*. https://expressjs.com/
- Guaman, M. (s. f.). *Plantilla de informe de Tendencias Tecnológicas*. https://github.com/maguaman2/informe-tendencias
