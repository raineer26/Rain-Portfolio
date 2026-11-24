// A pane of liquid glass (quickLiquid, vendored in ../vendor/quick-liquid) laid behind a floating control.
// It sits as a background plate rather than wrapping the control: the control keeps its own element, focus ring
// and tooltips (the glass clips whatever is inside it), and its content is never moved around by the library.
//
// Only small floating pieces get glass. Every scrolled frame, the browser redraws what is behind each pane,
// so a full-width bar of it would bring back the lag the header blur used to cause.
import { LiquidGlass } from "../vendor/quick-liquid/react/LiquidGlass";
import type { LiquidGlassConfig } from "../vendor/quick-liquid/core/config";
import { cn } from "@/lib/utils";

type Brands = { userAgentData?: { brands: { brand: string }[] } };

// The bending (refraction) needs a Chromium browser: Chrome, Edge, Opera, Samsung Internet. Safari and Firefox
// can't apply an SVG filter to what's behind an element, and get frosted glass with the same rim and tint instead.
const chromium =
  typeof navigator !== "undefined" && !!(navigator as Navigator & Brands).userAgentData?.brands.some((b) => b.brand === "Chromium");

const BASE: Partial<LiquidGlassConfig> = {
  material: "regular",
  appearance: "dark",
  // Smoked to the page's own ink, so light text stays readable over the bright certificate frames.
  tint: "9, 9, 10",
  tintOpacity: 0.42,
  // One displacement pass instead of three (red, green and blue split): a fraction of the cost, and the split
  // is barely visible on controls this small.
  chromaticAberration: 0,
  quality: "medium",
  refractionMode: chromium ? "auto" : "css",
};

/**
 * Liquid glass inside a `.btn`: a glossy rim, sheen and frost over the button's own colour, under its label
 * (`.btn` is its own stacking layer, so the pane can sit just above the button's background).
 * The bending needs something busy behind the button to show, so only `refract` buttons (over the towers) do it;
 * the rest skip it, which also spares the browser from drawing a lens image for every button size.
 */
export function BtnGlass({ gold = false, refract = false }: { gold?: boolean; refract?: boolean }) {
  return (
    <Glass
      radius={24}
      className="-z-10"
      config={{
        material: "thin",
        // Gold buttons: clear glass over the gold, lit from above. Outline buttons: smoked glass.
        ...(gold ? { appearance: "light", tint: "255, 255, 255", tintOpacity: 0.03 } : { tintOpacity: 0.3 }),
        bezelWidth: 12,
        refractionStrength: 8,
        specularStrength: 0.42,
        refractionMode: refract && chromium ? "auto" : "css",
      }}
    />
  );
}

export default function Glass({ radius, className, config }: { radius: number; className?: string; config?: Partial<LiquidGlassConfig> }) {
  return (
    <LiquidGlass
      aria-hidden="true"
      config={{ ...BASE, borderRadius: radius, ...config }}
      className={cn("pointer-events-none absolute inset-0", className)}
    />
  );
}
