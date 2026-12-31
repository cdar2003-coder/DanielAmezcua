# Biblia de personajes

La referencia oficial es `assets/characters/reference_sheet.png`. Si un texto y la imagen se contradicen, manda la imagen. Los recortes individuales están en `assets/characters/<personaje>/`.

| | Kenyareza | Bananiel | Uvaleria | Piñardo |
|---|---|---|---|---|
| Fruta | Cereza rojo oscuro, tallo y una hoja | Plátano alto y curvo | Racimo de uvas moradas, hoja de parra | Piña con corona de hojas |
| Vestuario | Vestido vino de satín, tirantes delgados, abertura en la pierna | Traje azul marino, camisa azul abierta, **sin corbata ni moño**, pañuelo blanco, reloj | Vestido esmeralda de cuello halter, abertura en la pierna | Bata blanca, chaleco oscuro, corbata vino, pluma azul |
| Accesorios | Aretes de rubí, collar y pulsera dorados | Reloj plateado | Arracadas y pulsera doradas | Lentes delgados rectangulares |
| Carácter | Elegante, manipuladora, obsesiva | Infiel, nervioso, cobarde | Envidiosa, calculadora, traicionera | Respetable por fuera, inquietante por dentro |
| Gesto típico | Mira desde abajo de las cejas y sonríe | Se toca la cabeza, suda | Brazos cruzados, barbilla en alto | Dedos juntos, media sonrisa |
| Voz | Tamara | Roberto | Mercedes | Manolo |

Los `voice_id` están en `VOICE_CONFIG.json`. La descripción en inglés que se pega en cada prompt está en `prompts/ANIMATION_PROMPTS.json` (`character_anchor`).

## Lo que nunca cambia

- La cabeza es la fruta completa. Nunca lleva pelo humano ni cara humana.
- Manos de cinco dedos, cuerpo humano estilizado.
- El rostro, los colores, el vestuario y la voz son los mismos en todos los capítulos, salvo que el guion pida un cambio.

## Desvíos conocidos del EP01

- Kenyareza sale sin tirantes en los planos 1 a 4. Uvaleria también sale sin tirantes en los dos primeros.
- Bananiel lleva corbata de moño en la escena 1.

Los prompts de personaje ya describen escote y cuello para que no se repita.

## Vistas de ángulo

Faltan las hojas de giro (frente, tres cuartos, perfil, espalda). Sus prompts están listos en `turnarounds`, dentro de `prompts/ANIMATION_PROMPTS.json`.
