# Kenyareza: guía de producción

Serie de frutinovelas 3D verticales en español mexicano. Antes de tocar un capítulo, lee `CHARACTER_BIBLE.md`, `STYLE_GUIDE.md` y `STORY_BIBLE.md`.

## Reglas
- ElevenLabs es el proveedor. No se cambia sin autorización.
- Las voces de `VOICE_CONFIG.json` son permanentes.
- El repositorio es público: nada de credenciales.
- Estima el costo antes de generar y no repitas una generación sin saber por qué falló la anterior.

## Producir un capítulo
1. **Guion** en 4 escenas, 60 a 90 s. Anota los hechos nuevos en `STORY_BIBLE.md`.
2. **Imágenes clave**: una por plano, con la hoja de referencia conectada (nodo en `prompts/ANIMATION_PROMPTS.json`) y el `character_anchor` de cada personaje.
3. **Clips**: Veo a partir de cada imagen, con los `video_guardrails`. El diálogo va dentro del prompt y Veo sincroniza los labios.
4. **Voces**: separa el audio del clip por personaje y pásalo por el cambiador de voz a la voz permanente. Lo que se dice fuera de cámara se genera con Eleven v3.
5. **Tiempos**: transcribe cada audio para obtener el inicio y fin de cada palabra.
6. **Montaje**: crea `episodes/EPISODE_XX.json`, agrégalo a `src/Root.tsx` y corre `prepare-media`, `check` y `preview`.
7. **Revisión**: mira un cuadro por segundo, corrige y corre `render`.

## Convenciones del JSON
- `clips` describe qué parte del clip crudo se usa: `segments` (`in`, `out`, `speed`), `crop` `[x, y, ancho, alto]` y `reverse`.
- `lines[].at` cuenta desde el inicio del plano. `words` cuenta desde el inicio del audio.
- No cambies la velocidad de un segmento donde se ven labios hablando.
- Los WAV de `assets/voices/` y los clips de `assets/video/epXX/` son derivados. Se editan los originales.

## Lecciones
- Con tres personajes en cuadro Veo reemplazó a uno por una persona. Máximo dos que hablen por clip.
- Los modelos no respetan bien "hacia atrás": genera normal e invierte en el montaje.
- Veo Lite se degrada al final de algunos clips. Revisa siempre los últimos dos segundos.
- La transcripción acepta nodos de audio, no de video: extrae el MP3 primero.
- Para subir un archivo local a ElevenLabs, súbelo a GitHub y adjunta su enlace directo.
