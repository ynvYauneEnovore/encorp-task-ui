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

## Configuración

`static/config.json` indica dónde están la API y Keycloak. El panel lo lee al abrir, así que los mismos archivos compilados sirven para cualquier servidor: solo cambia ese archivo.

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
