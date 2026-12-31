import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TITLE_FONT } from "../fonts";

export const EndCard: React.FC<{ readonly text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clamp = {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  } as const;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "black",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: TITLE_FONT,
          fontWeight: 700,
          fontSize: 116,
          color: "#c4122f",
          textShadow: "0 0 60px rgba(196,18,47,0.55)",
          opacity: interpolate(frame, [1.5 * fps, 2.4 * fps], [0, 1], clamp),
          letterSpacing: interpolate(
            frame,
            [1.5 * fps, 5.6 * fps],
            ["2px", "9px"],
            { ...clamp, easing: Easing.out(Easing.quad) },
          ),
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
