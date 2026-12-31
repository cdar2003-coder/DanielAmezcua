# Kenyareza

Motor para producir frutinovelas verticales. ElevenLabs genera personajes, voces y sonido; Remotion monta; FFmpeg prepara y masteriza.

## Ver y exportar el EP01
Requiere Node 22.18 o posterior y FFmpeg.

```bash
npm install
npm run prepare-media   # recorta, invierte y ralentiza clips; normaliza voces
npm run check           # archivos, duraciones y claridad de los diálogos
npm run dev             # editor de Remotion
npm run preview         # borrador a media resolución
npm run render          # output/KENYAREZA_EP01.mp4
npm test && npm run lint
```

Si Remotion no puede descargar su navegador, define `CHROME_PATH`.

## Dónde está cada cosa
| Ruta | Contenido |
|---|---|
| `episodes/EPISODE_01.json` | Montaje: planos, diálogos, subtítulos, efectos y música |
| `prompts/ANIMATION_PROMPTS.json` | Prompts exactos y revisión de cada clip |
| `VOICE_CONFIG.json` | Voces permanentes |
| `CHARACTER_BIBLE.md`, `STYLE_GUIDE.md`, `STORY_BIBLE.md` | Reglas de la serie |
| `assets/` | Personajes, escenas, voces, música, efectos y clips crudos |
| `src/`, `scripts/` | Motor de montaje y herramientas |

## Hacer el siguiente capítulo
El proceso completo está en `CLAUDE.md`. En corto: escribe el guion, calcula el costo, genera imágenes, clips y voces, copia el JSON del EP01 como base y regístralo en `src/Root.tsx`.

```bash
npm run estimate -- --imagen=10 --hablado8=5 --mudo4=4 --linea=15 --efecto=8 --musica70s=1
```
