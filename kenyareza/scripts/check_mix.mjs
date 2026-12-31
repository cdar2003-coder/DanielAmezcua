// Mide cuánto sobresale cada diálogo sobre música y efectos. Uso: node scripts/check_mix.mjs EPISODE_01
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { buildTimeline, musicVolume } from "../src/timeline.ts";

const MIN_DB = 8;
const RATE = 16000;
const ep = JSON.parse(
  readFileSync(`episodes/${process.argv[2] ?? "EPISODE_01"}.json`, "utf8"),
);
const t = buildTimeline(ep);
const at = (frame) => Math.round((frame / ep.fps) * RATE);
const load = (src) => {
  const b = execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      `assets/${src}`,
      "-ac",
      "1",
      "-ar",
      String(RATE),
      "-f",
      "f32le",
      "-",
    ],
    { maxBuffer: 1e9 },
  );
  return new Float32Array(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
  );
};
const size = at(t.durationInFrames);
const bed = new Float32Array(size);
const spans = t.lines.map((l) => ({
  from: l.words[0].from,
  to: l.words.at(-1).to,
}));
const music = load(ep.music.src);
for (let i = 0; i < Math.min(at(t.musicEnd), music.length); i++)
  bed[i] +=
    music[i] *
    musicVolume((i / RATE) * ep.fps, spans, ep.music.volume, ep.music.ducked);
for (const s of t.sfx) {
  const data = load(s.src);
  const start = at(s.from);
  const n = Math.min(at(s.end) - start, s.loop ? Infinity : data.length);
  for (let i = 0; i < n; i++)
    bed[start + i] += data[i % data.length] * s.volume;
}
const rms = (a) => Math.sqrt(a.reduce((x, v) => x + v * v, 0) / a.length);
let failed = false;
for (const [i, line] of t.lines.entries()) {
  const voice = load(`voices/${ep.id.toLowerCase()}/${line.id}.wav`);
  const a = at(spans[i].from);
  const b = at(spans[i].to);
  const offset = at(line.from);
  const db =
    20 *
    Math.log10(
      rms(voice.subarray(a - offset, b - offset)) / rms(bed.subarray(a, b)),
    );
  const isLow = db < MIN_DB;
  failed ||= isLow;
  console.log(
    `${line.id.padEnd(4)} ${db.toFixed(1)} dB${isLow ? "  <- se pierde" : ""}`,
  );
}
process.exit(failed ? 1 : 0);
