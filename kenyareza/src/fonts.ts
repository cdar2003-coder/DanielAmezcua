import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const CAPTION_FONT = "Montserrat";
export const TITLE_FONT = "Cinzel";

loadFont({
  family: CAPTION_FONT,
  url: staticFile("fonts/montserrat-latin-800-normal.woff2"),
  weight: "800",
});
loadFont({
  family: TITLE_FONT,
  url: staticFile("fonts/cinzel-latin-700-normal.woff2"),
  weight: "700",
});
