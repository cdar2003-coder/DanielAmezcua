export type Segment = { in: number; out: number; speed?: number };
export type Clip = {
  src: string;
  crop?: number[];
  reverse?: boolean;
  segments: Segment[];
};
export type Shot = {
  id: string;
  scene: number;
  clip?: string;
  zoom?: number[];
  origin?: string;
  zoomStyle?: string;
  shakeAt?: number;
  shakeFor?: number;
  flash?: string;
  fadeIn?: number;
  endCard?: string;
  seconds?: number;
  lines?: { id: string; at: number }[];
};
export type Line = {
  character: string;
  source?: string;
  trim?: number[];
  trim2?: number[];
  lufs?: number;
  words: (string | number)[][];
};
export type Sfx = {
  src: string;
  shot: string;
  at: number;
  until?: string;
  volume: number;
  loop?: boolean;
};
export type Episode = {
  id: string;
  title: string;
  fps: number;
  width: number;
  height: number;
  clips: Record<string, Clip>;
  shots: Shot[];
  lines: Record<string, Line>;
  sfx: Sfx[];
  music: { src: string; volume: number; ducked: number; until: string };
};
export type Word = { text: string; from: number; to: number };

export const clipSeconds = (clip: Clip) =>
  clip.segments.reduce((s, g) => s + (g.out - g.in) / (g.speed ?? 1), 0);

/** Frames que dura un plano: los clips mandan, la tarjeta final usa `seconds`. */
export const shotFrames = (ep: Episode, shot: Shot) => {
  const seconds = shot.clip ? clipSeconds(ep.clips[shot.clip]) : shot.seconds;
  if (!seconds) throw new Error(`El plano ${shot.id} no tiene duración`);
  return Math.floor(seconds * ep.fps + 1e-6);
};

export const buildTimeline = (ep: Episode) => {
  const { fps } = ep;
  let cursor = 0;
  const shots = ep.shots.map((shot) => {
    const from = cursor;
    const durationInFrames = shotFrames(ep, shot);
    cursor += durationInFrames;
    return { ...shot, from, durationInFrames };
  });
  const startOf = (id: string) => {
    const shot = shots.find((s) => s.id === id);
    if (!shot) throw new Error(`No existe el plano ${id}`);
    return shot.from;
  };
  const lines = shots.flatMap((shot) =>
    (shot.lines ?? []).map(({ id, at }) => {
      const line = ep.lines[id];
      if (!line) throw new Error(`No existe la línea ${id}`);
      const from = shot.from + Math.round(at * fps);
      const words: Word[] = line.words.map(([text, a, b]) => ({
        text: String(text),
        from: from + Math.round(Number(a) * fps),
        to: from + Math.round(Number(b) * fps),
      }));
      return { id, character: line.character, from, words };
    }),
  );
  const sfx = ep.sfx.map((s) => {
    const from = startOf(s.shot) + Math.round(s.at * fps);
    return { ...s, from, end: s.until ? startOf(s.until) : cursor };
  });
  return {
    shots,
    lines,
    sfx,
    musicEnd: startOf(ep.music.until),
    durationInFrames: cursor,
  };
};

export type TimedLine = ReturnType<typeof buildTimeline>["lines"][number];

/** Parte cada línea en bloques cortos (máx. 3 palabras o 20 letras). */
export const captionPages = (lines: TimedLine[]) =>
  lines.flatMap((line, lineIndex) => {
    const groups: Word[][] = [];
    for (const word of line.words) {
      const last = groups.at(-1);
      const length = last?.reduce((n, w) => n + w.text.length + 1, 0) ?? 0;
      const isFull =
        !last ||
        last.length === 3 ||
        length + word.text.length > 20 ||
        /[.,…!?]$/.test(last.at(-1)!.text);
      if (isFull) groups.push([word]);
      else last.push(word);
    }
    return groups.map((words, i) => {
      const next =
        groups[i + 1]?.[0].from ?? lines[lineIndex + 1]?.words[0].from;
      const end = words.at(-1)!.to + 10;
      return {
        character: line.character,
        words,
        from: words[0].from,
        to: next === undefined ? end : Math.min(end, next),
      };
    });
  });

/** Volumen de la música en un frame: baja mientras alguien habla. */
export const musicVolume = (
  frame: number,
  spans: { from: number; to: number }[],
  full: number,
  ducked: number,
  ramp = 8,
) => {
  let amount = 0;
  for (const { from, to } of spans) {
    const distance = frame < from ? from - frame : frame > to ? frame - to : 0;
    amount = Math.max(amount, 1 - Math.min(1, distance / ramp));
  }
  return full + (ducked - full) * amount;
};
