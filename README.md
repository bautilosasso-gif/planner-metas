# Planner El Cruce

Planner personal en español para organizar el día, seguir metas y preparar El Cruce 2027, una carrera de montaña de 3 etapas en 3 días.

**Si venís a auditar, empezá por [AUDITORIA.md](AUDITORIA.md).**

## Qué hay

| Carpeta | Contenido |
|---|---|
| `planner/index.html` | La app completa: HTML, CSS y JavaScript en un archivo, sin framework ni compilación |
| `widget/` | Widget de iPhone, independiente del planner: hábitos y kilómetros del mes |
| `pruebas/` | Prueba de punta a punta con Playwright y datos simulados |

## Qué hace

- **Hoy:** entrenamiento, tareas, hábitos, suplementos, comida, agua y sueño.
- **Cruce:** cuenta regresiva, fechas clave, días de running y gym con detalle, carga semanal, ritmo contra el corte, rutina, zapatillas y equipo.
- **Semana:** plan semanal, con Google Calendar en solo lectura si se activa.
- **Metas:** objetivos con avance y ritmo necesario.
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

- **Datos:** base del artifact de Claude, en `data/users/<id>/`. Un documento por día (`lists/days/AAAA-MM-DD`) y uno por meta, hábito, nota o zapatilla. Los ajustes, la rutina y las fechas marcadas van en `settings`.
- **Borrado:** se marca `del: true`, para poder deshacer.
- **Permisos de la página:** `db`, `user`, `sample` con imágenes y `mcp` solo para `list_events` de Google Calendar.
- **Foto de comida:** se achica en el dispositivo, se envía a Claude para estimar y el planner no la guarda.
- **Widget:** guarda sus propios datos. No comparte nada con el planner.

Este repositorio no contiene datos personales ni claves. Todos los datos de la prueba son inventados.
