import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import voices from "../../VOICE_CONFIG.json";
import { CAPTION_FONT } from "../fonts";
import { captionPages, type TimedLine } from "../timeline";

export const Captions: React.FC<{ readonly lines: TimedLine[] }> = ({
  lines,
}) => {
  const frame = useCurrentFrame();
  const page = captionPages(lines).find((p) => frame >= p.from && frame < p.to);
  if (!page) return null;
  const color =
    voices.characters[page.character as keyof typeof voices.characters]
      .captionColor;

  return (
    <AbsoluteFill>
      {/* Zona segura: por encima de la descripción y lejos de los botones. */}
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 150,
          top: 1290,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: 22,
          rowGap: 4,
          fontFamily: CAPTION_FONT,
          fontWeight: 800,
          fontSize: 76,
          lineHeight: 1.18,
          textTransform: "uppercase",
          scale: interpolate(frame, [page.from, page.from + 4], [0.86, 1], {
            extrapolateRight: "clamp",
          }),
        }}
      >
        {page.words.map((word) => (
          <span
            key={word.from}
            style={{
              color: frame >= word.from ? color : "white",
              WebkitTextStroke: "14px #0b0208",
              paintOrder: "stroke fill",
              textShadow: "0 8px 22px rgba(0,0,0,0.75)",
            }}
          >
            {word.text}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
