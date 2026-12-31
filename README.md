# Planner y metas

Planner personal en español para organizar el día, seguir metas y preparar cualquier evento con fecha: un viaje, un examen, una mudanza o una carrera. Cada persona prende solo las secciones que usa.

Trae un evento de ejemplo, El Cruce 2027 (carrera de montaña), que se puede quitar.

**Si venís a auditar, empezá por [AUDITORIA.md](AUDITORIA.md).**

## Qué hay

| Carpeta | Contenido |
|---|---|
| `planner/index.html` | La app completa: HTML, CSS y JavaScript en un archivo, sin framework ni compilación |
| `widget/` | Widget de iPhone, independiente del planner: hábitos y kilómetros del mes |
| `pruebas/` | Prueba de punta a punta con Playwright y datos simulados |

## Qué hace

- **Hoy:** tareas, hábitos, entrenamiento, suplementos, comida, agua y sueño. Todo menos las tareas se puede apagar.
- **Semana:** plan semanal, fechas de eventos y, si se activa, Google Calendar en solo lectura.
- **Metas:** objetivos con avance y ritmo necesario, y eventos con cuenta regresiva, fechas previas y lista de cosas.
- **Entreno:** días de running y gym con detalle, carga semanal, ritmo, rutina y zapatillas.
- **Coach:** respuestas de Claude a partir de los datos cargados.
- **Más:** notas y ajustes.

## Cómo probarlo

Con Node 18 o posterior:

```bash
npm install
```

```bash
npx playwright install chromium
```

```bash
npm test
```

Las capturas quedan en `pruebas/capturas/`.

Abrir `planner/index.html` con doble clic no alcanza: muestra un aviso, porque los datos y el coach dependen de `window.claude`, que solo existe dentro de claude.ai. La prueba lo reemplaza por un simulador.

## Cómo está armado

- **Datos:** base del artifact de Claude, en `data/users/<id>/`. Un documento por día (`lists/days/AAAA-MM-DD`) y uno por meta, evento, hábito, nota o zapatilla. Los ajustes, la rutina, las tareas que se repiten y las marcas de El Cruce van en `settings`.
- **Borrado:** se marca `del: true`, para poder deshacer.
- **Permisos de la página:** `db`, `user`, `sample` con imágenes y `mcp` solo para `list_events` de Google Calendar.
- **Foto de comida:** se achica en el dispositivo, se envía a Claude para estimar y el planner no la guarda.
- **Widget:** guarda sus propios datos. No comparte nada con el planner.

Este repositorio no contiene datos personales ni claves. Todos los datos de la prueba son inventados.
