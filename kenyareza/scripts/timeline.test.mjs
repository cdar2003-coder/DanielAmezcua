import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  buildTimeline,
  captionPages,
  clipSeconds,
  musicVolume,
} from "../src/timeline.ts";

const ep = JSON.parse(
  await readFile(
    new URL("../episodes/EPISODE_01.json", import.meta.url),
    "utf8",
  ),
);

test("la velocidad alarga o acorta el clip", () => {
  assert.equal(
    clipSeconds({
      src: "x",
      segments: [
        { in: 0, out: 2, speed: 0.5 },
        { in: 2, out: 3 },
      ],
    }),
    5,
  );
});

test("los planos son consecutivos y duran entre 60 y 90 s", () => {
  const { shots, durationInFrames } = buildTimeline(ep);
  let cursor = 0;
  for (const s of shots) {
    assert.equal(s.from, cursor);
    cursor += s.durationInFrames;
  }
  assert.equal(cursor, durationInFrames);
  assert.ok(cursor >= 60 * ep.fps && cursor <= 90 * ep.fps);
});

test("el conflicto empieza antes de 2 segundos", () => {
  assert.ok(buildTimeline(ep).lines[0].words[0].from < 2 * ep.fps);
});

test("los diálogos no se enciman", () => {
  const { lines } = buildTimeline(ep);
  for (let i = 1; i < lines.length; i++)
    assert.ok(
      lines[i].words[0].from >= lines[i - 1].words.at(-1).to,
      lines[i].id,
    );
});

test("los subtítulos conservan cada palabra y nunca se enciman", () => {
  const { lines } = buildTimeline(ep);
  const pages = captionPages(lines);
  assert.deepEqual(
    pages.flatMap((p) => p.words),
    lines.flatMap((l) => l.words),
  );
  for (let i = 1; i < pages.length; i++)
    assert.ok(pages[i].from >= pages[i - 1].to);
});

test("la música baja con la voz y sube después", () => {
  const spans = [{ from: 100, to: 200 }];
  assert.equal(musicVolume(0, spans, 1, 0.2), 1);
  assert.ok(Math.abs(musicVolume(150, spans, 1, 0.2) - 0.2) < 1e-9);
  assert.equal(musicVolume(300, spans, 1, 0.2), 1);
});

test("un plano inexistente falla con mensaje claro", () => {
  assert.throws(
    () => buildTimeline({ ...ep, music: { ...ep.music, until: "nope" } }),
    /nope/,
  );
});
