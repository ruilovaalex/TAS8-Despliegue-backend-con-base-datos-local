#!/bin/sh
# Prueba el CRUD completo contra el contenedor del backend
API=${API:-http://localhost:3000}
req() { echo "\$ $1 $2 $3"; curl -s -w '  [HTTP %{http_code}]\n' -X "$1" "$API$2" -H 'Content-Type: application/json' ${3:+--data-binary "$3"}; }
req GET /health
req GET /productos
req POST /productos '{"nombre":"Monitor 24 pulgadas","precio":129.9,"stock":5}'
req GET /productos/3
req PUT /productos/3 '{"nombre":"Monitor 24 pulgadas","precio":119.9,"stock":4}'
req DELETE /productos/2
req GET /productos/2
req POST /productos '{"nombre":"","precio":-1}'
req GET /productos
