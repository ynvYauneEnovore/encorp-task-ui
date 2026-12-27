# WORKER · Panel

Panel web de WORKER para gestionar organizaciones, proyectos y tareas. Usa la [API en Rust](https://github.com/ynvYauneEnovore/encorp-task-api-rust) y Keycloak para iniciar sesión.

## Correrlo en tu equipo

Necesitas [Node](https://nodejs.org) 22.17 o posterior y la API levantada en `localhost:3000`. Su README explica cómo hacerlo con un solo comando.

```bash
npm install
```

```bash
npm run dev
```

Abre <http://localhost:5173> y entra con `demo`, clave `demo`.

## Qué incluye

- **Trabajo:** proyectos, tareas en lista y tablero, subtareas, dependencias, archivos, comentarios, cronómetro, plantillas e importación desde Excel.
- **Seguimiento:** actividad, reportes en Excel y PDF, auditoría y uso de IA.
- **Sitio web:** artículos en varios idiomas, mensajes, comentarios y testimonios.
- **Avisos:** cambios en vivo, avisos de escritorio y sonidos.
- **GitHub:** repositorios vinculados y commits en cada tarea.

En español e inglés, con tema claro y oscuro, y también en el teléfono.

## Configuración

Al abrir, el panel lee en `/config.json` dónde están la API y Keycloak. En desarrollo ese archivo es `static/config.json`; en la imagen Docker sale de estas variables:

| Variable             | Qué es                                  |
| -------------------- | --------------------------------------- |
| `API_URL`            | Dirección de la API, sin `/v1` al final |
| `KEYCLOAK_URL`       | Dirección de Keycloak                   |
| `KEYCLOAK_REALM`     | Realm donde están las personas          |
| `KEYCLOAK_CLIENT_ID` | Cliente público del panel               |

Son direcciones para el navegador: deben abrir desde el equipo de cada persona.

## Despliegue

Cada cambio en `main` publica la imagen después de probarla:

```bash
docker run -p 8081:8080 -e API_URL=https://api.example.com -e KEYCLOAK_URL=https://auth.example.com -e KEYCLOAK_REALM=worker -e KEYCLOAK_CLIENT_ID=worker ghcr.io/ynvyauneenovore/encorp-task-ui:latest
```

Al publicarlo en una dirección nueva, agrégala en:

- **La API:** en `CORS_ORIGINS`, y en `APP_URL` para los enlaces de los correos.
- **El cliente de Keycloak:** en _Valid redirect URIs_ (terminada en `/*`) y en _Web origins_.

En `k8s/` hay un ejemplo para Kubernetes con Argo CD. El flujo anota ahí cada imagen nueva y Argo CD la despliega. Antes de aplicarlo crea el ConfigMap con tus direcciones:

```bash
kubectl -n ynvbo create configmap encorp-task-ui-env --from-literal=API_URL=https://api.example.com --from-literal=KEYCLOAK_URL=https://auth.example.com --from-literal=KEYCLOAK_REALM=worker --from-literal=KEYCLOAK_CLIENT_ID=worker
```

```bash
kubectl apply -f k8s/argocd/aplicacion.yaml
```

El ejemplo no incluye el dominio: apunta tu Ingress al servicio `encorp-task-ui`, puerto 80.

## Comandos

| Comando         | Qué hace                                                       |
| --------------- | -------------------------------------------------------------- |
| `npm run dev`   | Abre el panel y recarga con cada cambio                        |
| `npm run check` | Revisa los tipos                                               |
| `npm run lint`  | Revisa formato y reglas                                        |
| `npm test`      | Corre las pruebas                                              |
| `npm run build` | Compila en `build/`, como archivos estáticos                   |
| `npm run api`   | Actualiza los tipos desde la API levantada en `localhost:3000` |

## Cómo está organizado

| Carpeta                     | Contenido                                               |
| --------------------------- | ------------------------------------------------------- |
| `src/routes/(panel)`        | Pantallas que piden sesión                              |
| `src/lib/api`               | Cliente de la API; `schema.d.ts` se genera, no se edita |
| `src/lib/session.svelte.ts` | Sesión, organización elegida y permisos                 |
| `src/lib/ui`                | Piezas compartidas                                      |
| `src/lib/i18n`              | Textos en inglés; el español es la clave                |

El menú muestra solo lo que permite tu rol, y la API vuelve a comprobarlo en cada petición.
