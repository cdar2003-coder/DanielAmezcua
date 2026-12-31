# Guía de estilo

## Imagen
- Animación 3D de cine: piel de fruta con textura, gotas, luz de contorno, poca profundidad de campo.
- Telenovela de lujo con terror psicológico: caoba, terciopelo, velas, tormenta, sombras largas.
- Mansión en azul y ámbar. Consultorio en verde. Kenyareza al mando en rojo.
- Vertical 1080×1920, 30 fps. Caras en el tercio superior o al centro.

## Ritmo
- El conflicto se oye antes del segundo 2. Sin logotipos ni introducción.
- Planos de 2 a 7 segundos. Cada escena trae un giro.
- Los golpes importantes llevan primer plano, zoom y efecto.
- El capítulo termina en suspenso y nadie explica el misterio.

## Recursos del montaje (`episodes/*.json`)
| Campo | Efecto |
|---|---|
| `zoom`, `origin` | Acercamiento continuo hacia un punto |
| `zoomStyle: "telenovela"` | Tres golpes de zoom secos |
| `shakeAt`, `shakeFor` | Sacudida de cámara |
| `flash` | Destello de color al entrar al plano |
| `fadeIn` | Entrada desde negro, para cambiar de lugar |

## Subtítulos
- Montserrat 800, 76 px, máximo tres palabras. Cada palabra toma el color del personaje al decirse.
- Van a 1290 px de altura con margen derecho amplio, fuera de los botones de TikTok y Reels.
- "CONTINUARÁ…" en Cinzel 700, rojo sobre negro.

## Sonido
- Voz a −16 LUFS, máster a −14 LUFS, pico máximo −1 dB.
- La música baja sola cuando alguien habla. Todo diálogo debe quedar al menos 8 dB arriba del fondo (`npm run check` lo mide).
- El silencio también es un efecto: el latido entra después de la frase, nunca encima.
