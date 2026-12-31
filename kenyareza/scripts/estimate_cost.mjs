// Estima créditos de ElevenLabs de un capítulo antes de generar.
// Uso: node scripts/estimate_cost.mjs --mudo4=3 --hablado8=5 --imagen=10 --linea=15 --efecto=8 --musica70s=1
// Precios vistos en la cuenta el 2026-12-30. Confirma siempre con estimate_only.
const prices = {
  // Veo 3.1 Lite 720p, precio completo (sin descuento de lanzamiento).
  mudo4: 727,
  mudo6: 1091,
  mudo8: 1454,
  hablado6: 1818,
  hablado8: 2424,
  imagen: 153,
  linea: 35,
  efecto: 7,
  musica70s: 525,
};
const counts = Object.fromEntries(
  process.argv
    .slice(2)
    .map((a) => a.replace(/^--/, "").split("="))
    .map(([k, v]) => [k, Number(v)]),
);
let total = 0;
for (const [key, count] of Object.entries(counts)) {
  if (!(key in prices))
    throw new Error(
      `Concepto desconocido: ${key}. Usa: ${Object.keys(prices).join(", ")}`,
    );
  const cost = prices[key] * count;
  total += cost;
  console.log(`${key.padEnd(8)} ${count} x ${prices[key]} = ${cost}`);
}
console.log(`TOTAL ${total} créditos`);
