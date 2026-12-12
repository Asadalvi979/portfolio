import Starfield from "./Starfield";
import Nebula from "./Nebula";
import OrbitalRings from "./OrbitalRings";
import { ParallaxLayer } from "./motion/ParallaxLayer";

/**
 * CelestialBackground — composes Starfield + Nebula + OrbitalRings (+ optional
 * vignette) behind content. All layers are CSS/SVG only; no binary assets.
 *
 * Usage: wrap a section/hero. Children render above the layers in a
 * `relative` container. The background itself is `aria-hidden` and
 * pointer-events-none, so it never interferes with reading or clicking.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @param {"origin" | "galaxy" | "section" | "minimal"} [props.variant="section"]
 *   origin  — full hero sky: dense stars, mixed nebula, rings, vignette
 *   galaxy  — dense stars, blue nebula, rings, no vignette
 *   section — default stars, subtle mixed nebula, no rings
 *   minimal — sparse stars only (forms, footers, dense text)
 * @param {"sparse" | "default" | "dense"} [props.density] — overrides variant default
 * @param {"subtle" | "default" | "strong"} [props.intensity="default"]
 * @param {boolean} [props.rings] — overrides variant default
 * @param {boolean} [props.vignette] — soft darkening at the edges (hero only)
 * @param {boolean} [props.entrance=false] — Stage B: the whole sky fades
 *   in over the ~1s entrance token (`.animate-atmosphere-enter`, CSS, so
 *   reduced motion collapses it to instant with no hydration risk).
 *   Origin only; other pages keep their instant background.
 * @param {boolean} [props.parallax=false] — Stage B: layered
 *   pointer-responsive parallax on the decorative layers (stars depth 6,
 *   nebula depth 10, rings depth 4). Fine-pointer only, paused /
 *   reduced-motion aware, off-screen guarded — all inside
 *   `usePointerParallax`. Origin only; the layers are wrapped, never
 *   re-implemented, so their own ambient drift animations are untouched.
 * @param {string} [props.className] — extra classes on the outer wrapper
 */
const VARIANTS = {
  origin: { density: "dense", nebula: "mixed", rings: true, vignette: true },
  galaxy: { density: "dense", nebula: "blue", rings: true, vignette: false },
  section: { density: "default", nebula: "mixed", rings: false, vignette: false },
  minimal: { density: "sparse", nebula: null, rings: false, vignette: false },
};

export default function CelestialBackground({
  children,
  variant = "section",
  density,
  intensity = "default",
  rings,
  vignette,
  entrance = false,
  parallax = false,
  className = "",
}) {
  const preset = VARIANTS[variant] ?? VARIANTS.section;
  const starDensity = density ?? preset.density;
  const showRings = rings ?? preset.rings;
  const showVignette = vignette ?? preset.vignette;

  // The -inset-3 bleed on parallax wrappers means a ±10px pointer shift
  // never exposes an edge of the layer (the outer wrapper clips).
  const starLayer = (
    <Starfield density={starDensity} drift={variant === "origin" || variant === "galaxy"} />
  );
  const nebulaLayer = preset.nebula ? (
    <Nebula variant={preset.nebula} intensity={intensity} drift={variant === "origin" || variant === "galaxy"} />
  ) : null;
  const ringsLayer = showRings ? (
    <OrbitalRings
      className="absolute -right-40 -top-40 h-[720px] w-[720px] opacity-60"
      rings={4}
    />
  ) : null;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${entrance ? "animate-atmosphere-enter" : ""}`}
      >
        {parallax ? (
          <ParallaxLayer depth={6} className="absolute -inset-3">
            {starLayer}
          </ParallaxLayer>
        ) : (
          starLayer
        )}
        {nebulaLayer
          ? parallax
            ? (
              <ParallaxLayer depth={10} className="absolute -inset-3">
                {nebulaLayer}
              </ParallaxLayer>
            )
            : nebulaLayer
          : null}
        {ringsLayer
          ? parallax
            ? (
              <ParallaxLayer depth={4} className="absolute -inset-3">
                {ringsLayer}
              </ParallaxLayer>
            )
            : ringsLayer
          : null}
        {showVignette ? (
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 90% 80% at 50% 40%, transparent 55%, rgba(11, 14, 24, 0.55) 100%)",
            }}
          />
        ) : null}
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
