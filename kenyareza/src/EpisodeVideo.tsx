import { Audio } from "@remotion/media";
import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Captions } from "./components/Captions";
import { EndCard } from "./components/EndCard";
import { ShotView } from "./components/Shot";
import { buildTimeline, musicVolume, type Episode } from "./timeline";

export type EpisodeProps = { readonly episode: Episode };

export const EpisodeVideo: React.FC<EpisodeProps> = ({ episode }) => {
  const timeline = useMemo(() => buildTimeline(episode), [episode]);
  const dir = episode.id.toLowerCase();
  const { music } = episode;
  const spans = timeline.lines.map((l) => ({
    from: l.words[0].from,
    to: l.words.at(-1)!.to,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {timeline.shots.map((shot) => (
        <Sequence
          key={shot.id}
          name={shot.id}
          from={shot.from}
          durationInFrames={shot.durationInFrames}
        >
          {shot.endCard ? (
            <EndCard text={shot.endCard} />
          ) : (
            <ShotView
              shot={shot}
              dir={dir}
              durationInFrames={shot.durationInFrames}
            />
          )}
        </Sequence>
      ))}
      <Captions lines={timeline.lines} />

      {timeline.lines.map((line) => (
        <Sequence
          key={line.id}
          name={`voz ${line.id}`}
          from={line.from}
          layout="none"
        >
          <Audio src={staticFile(`voices/${dir}/${line.id}.wav`)} />
        </Sequence>
      ))}
      {timeline.sfx.map((s) => (
        <Sequence
          key={`${s.src}-${s.from}`}
          name={s.src}
          from={s.from}
          durationInFrames={s.end - s.from}
          layout="none"
        >
          <Audio src={staticFile(s.src)} volume={s.volume} loop={s.loop} />
        </Sequence>
      ))}
      <Sequence
        name="música"
        durationInFrames={timeline.musicEnd}
        layout="none"
      >
        <Audio
          src={staticFile(music.src)}
          volume={(f) => musicVolume(f, spans, music.volume, music.ducked)}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
