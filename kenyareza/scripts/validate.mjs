// Revisa que un episodio tenga todo lo que necesita antes de renderizar.
// Uso: node scripts/validate.mjs EPISODE_01
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { buildTimeline } from "../src/timeline.ts";

const name = process.argv[2] ?? "EPISODE_01";
const ep = JSON.parse(readFileSync(`episodes/${name}.json`, "utf8"));
const voices = JSON.parse(readFileSync("VOICE_CONFIG.json", "utf8")).characters;
const dir = ep.id.toLowerCase();
const problems = [];
const need = (path) => {
  if (existsSync(path)) return true;
  problems.push(`Falta ${path}`);
  return false;
};

const { shots, durationInFrames } = buildTimeline(ep);
for (const s of shots) {
  if (!s.clip) continue;
  const path = `assets/video/${dir}/${s.clip}.mp4`;
  if (!need(path)) continue;
  const [w, h, n] = execFileSync("ffprobe", [
    "-v",
    "error",
    "-select_streams",
    "v:0",
    "-show_entries",
    "stream=width,height,nb_frames",
    "-of",
    "csv=p=0",
    path,
  ])
    .toString()
    .trim()
    .split(",")
    .map(Number);
  if (w !== ep.width || h !== ep.height) problems.push(`${path}: ${w}x${h}`);
  if (n < s.durationInFrames)
    problems.push(
      `${path}: ${n} cuadros, se necesitan ${s.durationInFrames}. Corre npm run prepare-media`,
    );
}
for (const [id, line] of Object.entries(ep.lines)) {
  need(`assets/voices/${dir}/${id}.wav`);
  if (!voices[line.character])
    problems.push(`${id}: personaje sin voz: ${line.character}`);
}
for (const s of [...ep.sfx, ep.music]) need(`assets/${s.src}`);

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(
  `${ep.id} listo: ${shots.length} planos, ${(durationInFrames / ep.fps).toFixed(1)} s`,
);
