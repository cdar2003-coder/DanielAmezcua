import { Video } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Shot } from "../timeline";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const shakeOffset = (id: string, frame: number, shot: Shot, fps: number) => {
  if (shot.shakeAt === undefined) return "0px 0px";
  const start = shot.shakeAt * fps;
  const amount = interpolate(
    frame,
    [start - 1, start, start + (shot.shakeFor ?? 0.6) * fps],
    [0, 16, 0],
    clamp,
  );
  const x = (random(`${id}x${frame}`) - 0.5) * 2 * amount;
  const y = (random(`${id}y${frame}`) - 0.5) * 2 * amount;
  return `${x}px ${y}px`;
};

export const ShotView: React.FC<{
  readonly shot: Shot;
  readonly dir: string;
  readonly durationInFrames: number;
}> = ({ shot, dir, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [z0, z1] = shot.zoom ?? [1, 1];
  // "telenovela": tres golpes de zoom secos en vez de un acercamiento continuo.
  const isStepped = shot.zoomStyle === "telenovela";
  const step = (z1 - z0) / 3;
  const zoom = isStepped
    ? interpolate(
        frame,
        [0, 5, 20, 25, 42, 47, durationInFrames],
        [z0, z0 + step, z0 + step, z0 + 2 * step, z0 + 2 * step, z1, z1 + 0.05],
        clamp,
      )
    : interpolate(frame, [0, durationInFrames], [z0, z1], {
        ...clamp,
        easing: Easing.bezier(0.3, 0, 0.5, 1),
      });

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <AbsoluteFill
        style={{
          scale: zoom,
          transformOrigin: shot.origin ?? "50% 50%",
          translate: shakeOffset(shot.id, frame, shot, fps),
          filter: "contrast(1.06) saturate(1.08)",
        }}
      >
        <Video
          muted
          src={staticFile(`video/${dir}/${shot.clip}.mp4`)}
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, transparent 52%, rgba(5,0,8,0.6) 100%)",
        }}
      />
      {shot.flash ? (
        <AbsoluteFill
          style={{
            backgroundColor: shot.flash,
            opacity: interpolate(frame, [0, 9], [0.85, 0], clamp),
          }}
        />
      ) : null}
      {shot.fadeIn ? (
        <AbsoluteFill
          style={{
            backgroundColor: "black",
            opacity: interpolate(frame, [0, shot.fadeIn * fps], [1, 0], clamp),
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
