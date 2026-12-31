# Guía para la auditoría

Gracias por revisar. Buscamos errores, riesgos y mejoras concretas.

## Contexto

- Lo usa **una sola persona**, sobre todo desde un iPhone.
- Tiene que ser rápido: registrar algo del día debería llevar uno o dos toques.
- Guarda datos sensibles: comida, dolor, sueño y entrenamientos.
- Es un registro personal. No indica dietas, dosis ni diagnósticos.
- Es un planner **general**. El entrenamiento y El Cruce son un uso posible, no el centro.

## Qué mirar

1. **Datos:** ¿se puede perder o pisar algo al usar el celular y la compu a la vez, o con mala conexión? Ver `patch`, `merge` y `boot`.
2. **Seguridad:** ¿algún texto del usuario, del calendario o de Claude llega a la página sin escapar? Ver `esc` y las vistas en `V`.
3. **Privacidad:** ¿se envía a Claude más de lo necesario? Ver `ask` y `estimar`.
4. **Cálculos:** días, rachas, semanas, ritmo, bloques de 3 días y avisos de carga. Ver `streak`, `wsum` y `avisos`.
5. **Uso general:** ¿sirve para trabajo, estudio, viajes o la casa? ¿Qué sobra o falta para alguien que no entrena?
6. **Entrenamiento:** ¿sirven los avisos y las métricas? ¿Qué falta?
7. **Uso en el celular:** pasos de más, textos confusos, botones chicos, accesibilidad.
8. **Código:** qué conviene separar o simplificar para poder mantenerlo.

## Límites que ya conocemos

- La prueba usa un simulador. **Falta verificar** el guardado real, la sincronización entre dispositivos, una foto real y el formato real de Google Calendar.
- Se leen los últimos 1.000 días cargados.
- "Copiar respaldo" exporta los datos, pero no hay forma de importarlos.
- El aviso de carga salta con más de 30% sobre el promedio de 4 semanas y más de 5 km de diferencia. Es una regla simple, no una medida validada de riesgo de lesión.
- El aviso de dolor salta con 4 o más en dos entrenamientos dentro de 7 días. El umbral es nuestro.
- La estimación de calorías por foto puede fallar bastante, sobre todo en porciones, aceite y salsas.
- Las fechas y el equipo de El Cruce están escritos en el código, según [elcruce.com.ar](https://elcruce.com.ar/) al 31/12/2026. Pueden cambiar.
- Las tareas solo se repiten por semana, no cada mes ni cada tantos días.
- No hay recordatorios ni notificaciones.
- No hay conexión con Strava. El widget y el planner no se sincronizan.
- El widget pasó su verificador de diseño, pero no se probó en un iPhone.
- El código está muy compacto y en un solo archivo.

## Cómo mandar los hallazgos

Un issue por hallazgo, o todos en una lista, con este formato:

```
Título:
Gravedad: crítica / alta / media / baja / idea
Dónde: archivo y función, o pantalla
Qué pasa:
Cómo reproducirlo:
Qué propondrías:
```

Para cambios de código, mejor una rama y un pull request por tema. No incluyas datos personales reales en issues, capturas ni pruebas.

**Si tenés poco tiempo:** contanos los 3 problemas más graves y las 3 mejoras que más valor darían.
