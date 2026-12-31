import React from "react";
import { Composition } from "remotion";
import episode01 from "../episodes/EPISODE_01.json";
import { EpisodeVideo } from "./EpisodeVideo";
import { buildTimeline, type Episode } from "./timeline";

// Para sumar un capítulo: importa su JSON y agrégalo aquí.
const episodes: Episode[] = [episode01];

export const RemotionRoot: React.FC = () => (
  <>
    {episodes.map((episode) => (
      <Composition
        key={episode.id}
        id={episode.id}
        component={EpisodeVideo}
        durationInFrames={buildTimeline(episode).durationInFrames}
        fps={episode.fps}
        width={episode.width}
        height={episode.height}
        defaultProps={{ episode }}
      />
    ))}
  </>
);
