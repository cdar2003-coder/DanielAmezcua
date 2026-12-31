// Renderiza y masteriza un episodio. Uso: node scripts/render.mjs [--preview] [EPISODE_01]
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";

const args = process.argv.slice(2);
const preview = args.includes("--preview");
const name = args.find((a) => !a.startsWith("--")) ?? "EPISODE_01";
const ep = JSON.parse(readFileSync(`episodes/${name}.json`, "utf8"));
const { masterLUFS, truePeakDb } = JSON.parse(
  readFileSync("VOICE_CONFIG.json", "utf8"),
).loudness;
execFileSync("node", ["scripts/validate.mjs", name], { stdio: "inherit" });
mkdirSync("output", { recursive: true });

const raw = `output/.${ep.id}-raw.mp4`;
const out = `output/KENYAREZA_${ep.id}${preview ? "_preview" : ""}.mp4`;
const flags = preview ? ["--scale=0.5", "--crf=26"] : ["--crf=17"];
if (process.env.CHROME_PATH)
  flags.push(`--browser-executable=${process.env.CHROME_PATH}`);
execFileSync(
  "npx",
  [
    "remotion",
    "render",
    ep.id,
    raw,
    "--codec=h264",
    "--audio-codec=aac",
    "--log=error",
    "--concurrency=4",
    ...flags,
  ],
  { stdio: "inherit" },
);

const target = `loudnorm=I=${masterLUFS}:TP=${truePeakDb - 0.5}:LRA=11`;
const { stderr } = spawnSync(
  "ffmpeg",
  [
    "-hide_banner",
    "-i",
    raw,
    "-af",
    `${target}:print_format=json`,
    "-vn",
    "-f",
    "null",
    "-",
  ],
  { encoding: "utf8" },
);
const m = JSON.parse(
  stderr.slice(stderr.lastIndexOf("{"), stderr.lastIndexOf("}") + 1),
);
execFileSync("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-i",
  raw,
  "-vf",
  "scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p",
  "-c:v",
  "libx264",
  "-preset",
  "fast",
  "-crf",
  "20",
  "-maxrate",
  "8M",
  "-bufsize",
  "16M",
  "-color_range",
  "tv",
  "-colorspace",
  "bt709",
  "-color_primaries",
  "bt709",
  "-color_trc",
  "bt709",
  "-af",
  `${target}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}`,
  "-c:a",
  "aac",
  "-b:a",
  "192k",
  "-ar",
  "48000",
  "-movflags",
  "+faststart",
  out,
]);
rmSync(raw);
console.log(out);
