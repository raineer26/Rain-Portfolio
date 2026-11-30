// Web-sized copies of an artwork (made by `npm run art:images`), with the original's size so the page can reserve
// space before the image loads.
import sizes from "./sizes.json";

const SIZES = sizes as unknown as Record<string, [number, number]>;

export type Pic = { src: string; srcSet: string; width: number; height: number; full: string };

export function pic(original: string): Pic {
  const [width, height] = SIZES[original] ?? [1200, 1200];
  const base = "/art/img/" + original.slice(1).replace(/\//g, "_").replace(/\.\w+$/, "");
  const big = width > 600;
  return {
    src: `${base}-${big ? 960 : 480}.webp`,
    srcSet: big ? `${base}-480.webp 480w, ${base}-960.webp 960w` : `${base}-480.webp ${Math.min(width, 480)}w`,
    width,
    height,
    full: original,
  };
}
