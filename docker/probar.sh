#!/usr/bin/env bash
# Comprueba una imagen del panel: docker/probar.sh worker-panel:prueba
set -euo pipefail
contenedor=$(docker run -d -p 127.0.0.1::8080 -e API_URL=https://api.example.com -e KEYCLOAK_REALM=prueba "$1")
trap 'docker rm -f "$contenedor" >/dev/null' EXIT
panel=http://$(docker port "$contenedor" 8080 | head -1)
curl --fail --silent --output /dev/null --retry 20 --retry-delay 1 --retry-all-errors "$panel/health" ||
  { docker logs "$contenedor"; exit 1; }

revisar() { # qué se espera, qué llegó
  [[ "$2" == *"$1"* ]] || { echo "Se esperaba «$1» y llegó: $2" >&2; exit 1; }
}
estado() { curl --silent --output /dev/null --write-out '%{http_code}' "$panel$1"; }

revisar '"api":"https://api.example.com"' "$(curl --fail --silent "$panel/config.json")"
revisar '"realm":"prueba"' "$(curl --fail --silent "$panel/config.json")"
pagina=$(curl --fail --silent "$panel/tasks/un-enlace-directo")
revisar '<title>WORKER</title>' "$pagina"
codigo=$(grep -oE '/_app/immutable/[^"]+\.js' <<<"$pagina" | head -1)
revisar 200 "$(estado "$codigo")"
revisar 404 "$(estado /_app/immutable/no-existe.js)"
revisar 'max-age=31536000' "$(curl --silent --head "$panel$codigo")"
revisar 'no-cache' "$(curl --silent --head "$panel/")"
revisar 'nosniff' "$(curl --silent --head "$panel/")"
echo "La imagen funciona."
