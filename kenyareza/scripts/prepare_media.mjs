// Convierte los clips y voces crudos en material listo para Remotion.
// Uso: node scripts/prepare_media.mjs EPISODE_01 [voices|clips|<id de clip>]
import { execFile } from "node:child_process";
import { mkdir, readFile } from "node:fs/promises";
import { promisify } from "node:util";
import { shotFrames } from "../src/timeline.ts";

const run = promisify(execFile);
const [name = "EPISODE_01", only] = process.argv.slice(2);
const ep = JSON.parse(await readFile(`episodes/${name}.json`, "utf8"));
const dir = ep.id.toLowerCase();
await mkdir(`assets/video/${dir}`, { recursive: true });
const ff = (args) =>
  run("ffmpeg", ["-v", "error", "-y", ...args], { maxBuffer: 1e8 });

const clipJob = (id) => async () => {
  const clip = ep.clips[id];
  const shot = ep.shots.find((s) => s.clip === id);
  const crop = clip.crop
    ? `crop=${clip.crop[2]}:${clip.crop[3]}:${clip.crop[0]}:${clip.crop[1]},`
    : "";
  const parts = clip.segments.map((s, i) => {
    const speed = s.speed ?? 1;
    // Por debajo de 1x se inventan cuadros intermedios para que no se vea a saltos.
    const slow =
      speed < 1
        ? `,minterpolate=fps=${ep.fps}:mi_mode=mci:mc_mode=aobmc:vsbmc=1:scd=none`
        : `,fps=${ep.fps}`;
    return `[0:v]${crop}trim=${s.in}:${s.out},setpts=(PTS-STARTPTS)/${speed}${clip.reverse ? ",reverse" : ""}${slow}[p${i}]`;
  });
  const n = clip.segments.length;
  const inputs = clip.segments.map((_, i) => `[p${i}]`).join("");
  const frames = shotFrames(ep, shot);
  const graph = `${parts.join(";")};${inputs}concat=n=${n}:v=1,scale=${ep.width}:${ep.height}:flags=lanczos,unsharp=5:5:0.5,tpad=stop_mode=clone:stop_duration=1,format=yuv420p[v]`;
  await ff([
    "-i",
    `assets/video/raw/${clip.src}.mp4`,
    "-filter_complex",
    graph,
    "-map",
    "[v]",
    "-an",
    "-frames:v",
    String(frames),
    "-r",
    String(ep.fps),
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-crf",
    "16",
    "-g",
    "15",
    `assets/video/${dir}/${id}.mp4`,
  ]);
  console.log("clip", id, frames);
};

const voiceJob = (id, line) => async () => {
  const src = `assets/voices/${dir}/${line.source ?? id}.mp3`;
  const cuts = [line.trim, line.trim2].filter(Boolean);
  const cut = cuts.length
    ? cuts
        .map((c, i) => `[0:a]atrim=${c[0]}:${c[1]},asetpts=PTS-STARTPTS[a${i}]`)
        .join(";") +
      `;${cuts.map((_, i) => `[a${i}]`).join("")}concat=n=${cuts.length}:v=0:a=1`
    : "[0:a]anull";
  // Las líneas son cortas: se mide y se aplica ganancia fija en vez de loudnorm.
  const base = `${cut},highpass=f=80,apad=whole_dur=3,aresample=48000`;
  const { stderr } = await run("ffmpeg", [
    "-hide_banner",
    "-i",
    src,
    "-filter_complex",
    `${base},ebur128=peak=true[o]`,
    "-map",
    "[o]",
    "-f",
    "null",
    "-",
  ]);
  const I = Number([...stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)[1]);
  const gain = (line.lufs ?? -16) - I;
  await ff([
    "-i",
    src,
    "-filter_complex",
    `${cut},highpass=f=80,aresample=48000,volume=${gain.toFixed(2)}dB,alimiter=limit=0.84:level=false[o]`,
    "-map",
    "[o]",
    "-ac",
    "1",
    `assets/voices/${dir}/${id}.wav`,
  ]);
  console.log("voz", id, `${I} LUFS`, `${gain.toFixed(1)} dB`);
};

const jobs = [];
if (!only || only === "voices") {
  for (const [id, l] of Object.entries(ep.lines)) jobs.push(voiceJob(id, l));
  jobs.push(voiceJob("laugh", { lufs: -18 }));
}
for (const id of Object.keys(ep.clips))
  if (!only || only === "clips" || only === id) jobs.push(clipJob(id));
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (jobs.length) await jobs.shift()();
  }),
);
