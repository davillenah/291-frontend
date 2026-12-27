# 291-frontend: guía para sesiones de Claude

- **Qué es:** las pantallas de la plataforma EPC (React + TypeScript): `web` (clientes e ingeniería), `console` (consola técnica) y `packages/ui` (lo común).
- **Dos repositorios, una carpeta por cada uno:** `291-frontend` (este) y `291-backend` (API, base de datos y motores). El coordinador de los harness es `291-coordinator`. Los **proyectos no van en ninguno**: viven en la carpeta de proyectos del coordinador.
- **Aquí no se calcula nada:** todo dato y resultado viene de la API de `291-backend`.
- **Antes de integrar en `dev`:** `python tools/check_boundaries.py`, `npm run typecheck`, `npm test` y `npm run build`. Una rama por tarea y fusión `--no-ff`. `main` es la estable. Nunca se sube a GitHub sin que el dueño lo pida.
- **Idioma:** se explica al usuario en español; el código va en inglés y los textos de las pantallas en `packages/ui/src` (es, en).
- **Un cambio de la API** lleva un commit en cada repositorio: primero el backend, de forma que la pantalla anterior siga funcionando.

## Programas de diseño
**IMPORTANTE. AutoCAD, SolidWorks, Revit y SketchUp están prohibidos** (orden del dueño, 27/12/2026). No se ejecutan, no se automatizan, no se exigen ni se proponen, aunque estén instalados. Se usa el reemplazo:

| Prohibido | Usar | Sin abrir la ventana |
|---|---|---|
| AutoCAD (y su consola) | Open CAD Studio | `OpenCADStudio --export entrada.dwg salida.dxf`, `--serve`, `--mcp` |
| SolidWorks | SolidCraft | `solidcraft-cli run`, `solidcraft-cli eval`, su servidor MCP |
| Revit | BIMCraft (IPedrax) | `bimcraft-cli convert`, `bimcraft-cli run`, `bimcraft-cli mcp` |
| SketchUp | IngeTrazo | `ingetrazo-mcp` |

Los archivos que otros entregan en los formatos de esos programas se leen con el reemplazo. Si el reemplazo no puede hacer algo, se avisa y se registra en el backlog; nunca se vuelve al programa prohibido.
