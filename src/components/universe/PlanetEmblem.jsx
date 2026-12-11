"use client";

import { useState } from "react";
import Image from "next/image";
import {
  planetHue,
  planetImageSrc,
  projectIdHash,
  projectMonogram,
  projectSlug,
} from "@/lib/project-links";

/**
 * PlanetEmblem — a project's planet: a procedurally textured orb in the
 * hue derived deterministically from the project id, with a thin orbital
 * ring and the project's monogram in Cormorant. No hotlinked Stitch art;
 * the same project always renders the same planet.
 *
 * Layers (bottom to top, single upper-left light source throughout):
 *   lit-hemisphere radial gradient, SVG feTurbulence surface (seeded by
 *   the id hash, rotated per hue), two subtle horizontal bands — SKIPPED
 *   when the hue sits in the champagne band 35–55° (CampNect, 48°), which
 *   instead gets stronger turbulence + crater dots so it never reads as a
 *   striped gold disc — three deterministic crater dots, a lower-right
 *   terminator shadow, and an inset atmosphere rim (light upper-left,
 *   dark lower-right). A second fainter inner ring appears at lg/xl and a
 *   moon dot at md and above.
 *
 * Recovered Stitch art (PLANET_IMAGES in src/lib/project-links.js, empty
 * for now): when an entry exists, the image renders instead of the
 * procedural layers and the monogram hides; a failed load falls back to
 * the procedural planet. The ring + selected glow stay in both paths.
 * A project with no entry always renders the procedural planet in its
 * planetHue with its monogram — never a grey placeholder, another
 * project's image, or a hotlink.
 *
 * The optional `hue` prop carries the render-time collision guardrail
 * (resolvePlanetHues): when two visible projects collide within 12° of
 * hue, the later one is nudged +37° at render time. Without it the
 * emblem uses planetHue(project) directly. No animation on the planet
 * itself, so prefers-reduced-motion needs no change.
 *
 * @param {object} props
 * @param {object} props.project
 * @param {"xs" | "cover" | "sm" | "md" | "lg" | "xl"} [props.size="md"]
 * @param {boolean} [props.selected=false] — selected planets get a
 *   champagne ring + glow so selected-world state is visible at a glance.
 * @param {number} [props.hue=null] — collision-adjusted hue from
 *   resolvePlanetHues(); null falls back to planetHue(project).
 * @param {string} [props.className]
 */
const SIZES = {
  xs: { orb: "h-7 w-7", text: "text-[11px]", ring: "h-[38px] w-[38px]", innerRing: null },
  // Stitch Project World cover emblem (40px).
  cover: { orb: "h-10 w-10", text: "text-[15px]", ring: "h-[52px] w-[52px]", innerRing: null },
  sm: { orb: "h-12 w-12", text: "text-title-md", ring: "h-[68px] w-[68px]", innerRing: null },
  md: { orb: "h-20 w-20", text: "text-headline-md", ring: "h-[104px] w-[104px]", innerRing: null },
  lg: { orb: "h-28 w-28", text: "text-display-md-mobile", ring: "h-[152px] w-[152px]", innerRing: "h-[119px] w-[119px]" },
  xl: { orb: "h-40 w-40", text: "text-display-md", ring: "h-[216px] w-[216px]", innerRing: "h-[168px] w-[168px]" },
};

// Deterministic crater dots: (x, y) as % of the orb, dot size as % of the
// orb diameter. Shifted by (hue % 7) - 3 points so each planet's craters
// sit in different places. They render under the terminator shadow, so
// they dim naturally on the dark side.
const CRATERS = [
  { left: 62, top: 38, size: 6 },
  { left: 40, top: 62, size: 4.5 },
  { left: 70, top: 60, size: 3.5 },
];

export default function PlanetEmblem({
  project,
  size = "md",
  selected = false,
  hue: hueOverride = null,
  className = "",
}) {
  const hue = hueOverride ?? planetHue(project);
  const sizeKey = SIZES[size] ? size : "md";
  const s = SIZES[sizeKey];
  const seed = projectIdHash(project);
  // One filter id per project (same project rendered twice on a page
  // reuses the identical filter definition, so duplicates are harmless).
  const filterId = `planet-surface-${projectSlug(project) || "world"}-${seed}`;
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = planetImageSrc(project);
  const showImage = Boolean(imageSrc) && !imageFailed;

  // Champagne-band planets (35–55°) skip the bands: stripes on a gold
  // disc would read as the UI accent. They get stronger turbulence
  // instead, and the crater dots carry the surface detail.
  const inChampagneBand = hue >= 35 && hue <= 55;
  const textureOpacity = inChampagneBand ? 0.65 : 0.5;
  const textureRotation = (hue % 40) - 20;
  const craterShift = (hue % 7) - 3;

  const litHemisphere = `radial-gradient(circle at 32% 28%, hsl(${hue} 85% 82%) 0%, hsl(${hue} 72% 60%) 38%, hsl(${hue} 62% 34%) 72%, hsl(${hue} 70% 16%) 100%)`;
  const terminator = `radial-gradient(circle at 68% 72%, transparent 55%, hsl(${hue} 70% 10% / 0.55) 100%)`;
  const atmosphereRim = `inset -6px -8px 18px hsl(${hue} 80% 20% / 0.5), inset 4px 6px 12px hsl(${hue} 90% 85% / 0.35)`;
  const bandWash = `linear-gradient(90deg, transparent, hsl(${hue} 80% 70% / 0.28), transparent)`;
  const glow = selected
    ? `0 0 32px hsl(${hue} 80% 55% / 0.45)`
    : `0 0 18px hsl(${hue} 70% 45% / 0.25)`;

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center transition-transform duration-state-change ease-state-change group-hover:scale-[1.04] ${className}`}
    >
      {/* Orbital ring — tilted ellipse, champagne when selected. */}
      <span
        className={`absolute rounded-[50%] border ${
          selected ? "border-universe-primary/80" : "border-universe-on-surface/25"
        } ${s.ring}`}
        style={{ transform: "rotate(-18deg) scaleY(0.42)" }}
      />
      {/* Second, fainter inner ring — lg/xl only. */}
      {s.innerRing ? (
        <span
          className={`absolute rounded-[50%] border border-universe-primary/25 ${s.innerRing}`}
          style={{ transform: "rotate(-18deg) scaleY(0.42)" }}
        />
      ) : null}
      {/* Moon dot at the ring's upper-right intersection — md and above. */}
      {sizeKey === "md" || sizeKey === "lg" || sizeKey === "xl" ? (
        <span
          className="absolute right-[12%] top-[6%] h-1.5 w-1.5 rounded-full bg-universe-primary"
          style={selected ? { boxShadow: "0 0 8px hsl(42 80% 70% / 0.8)" } : undefined}
        />
      ) : null}
      <span
        className={`relative flex items-center justify-center overflow-hidden rounded-full font-headline text-universe-surface-container-lowest ${s.orb} ${s.text} ${
          selected ? "ring-2 ring-universe-primary ring-offset-2 ring-offset-universe-surface-container-lowest" : ""
        }`}
        style={{ background: litHemisphere, boxShadow: glow }}
      >
        {showImage ? (
          // Recovered Stitch art: monogram hidden (Stitch planets carry
          // no letters), ring + selected glow stay. A failed load falls
          // back to the procedural planet below.
          <Image
            src={imageSrc}
            alt=""
            aria-hidden="true"
            fill
            sizes="160px"
            onError={() => setImageFailed(true)}
            className="rounded-full object-cover"
          />
        ) : (
          <>
            {/* Surface texture — seeded fractal noise, blended over the
                lit hemisphere and rotated per hue for variety. */}
            <svg
              aria-hidden="true"
              className="absolute inset-0 h-full w-full"
              style={{
                mixBlendMode: "overlay",
                opacity: textureOpacity,
                transform: `rotate(${textureRotation}deg) scale(1.15)`,
              }}
            >
              <defs>
                <filter id={filterId}>
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.012 0.02"
                    numOctaves="4"
                    seed={seed}
                  />
                  <feColorMatrix
                    type="matrix"
                    values="0 0 0 0 0.9 0 0 0 0 0.85 0 0 0 0 0.7 0 0 0 0.55 0"
                  />
                </filter>
              </defs>
              <rect width="100%" height="100%" filter={`url(#${filterId})`} />
            </svg>
            {/* Gas-giant bands — two subtle blurred stripes; skipped in
                the champagne band (see above). */}
            {!inChampagneBand ? (
              <>
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-[30%] h-[12%] w-full"
                  style={{ background: bandWash, filter: "blur(2px)" }}
                />
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-[58%] h-[8%] w-full opacity-70"
                  style={{ background: bandWash, filter: "blur(2px)" }}
                />
              </>
            ) : null}
            {/* Crater dots — deterministic positions per hue. */}
            {CRATERS.map((crater, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="absolute rounded-full"
                style={{
                  left: `${crater.left + craterShift}%`,
                  top: `${crater.top + craterShift}%`,
                  width: `${crater.size}%`,
                  height: `${crater.size}%`,
                  transform: "translate(-50%, -50%)",
                  background: `hsl(${hue} 60% 25% / 0.35)`,
                  boxShadow: "inset 1px 1px 2px hsl(0 0% 0% / 0.4)",
                }}
              />
            ))}
            {/* Terminator shadow — darkens the lower-right limb. */}
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full"
              style={{ background: terminator }}
            />
            {/* Atmosphere rim — light catches the upper-left edge. */}
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full"
              style={{ boxShadow: atmosphereRim }}
            />
            {/* Monogram — kept (it is the only text label distinguishing
                same-hue neighbours), softened now the disc has texture. */}
            <span
              className="relative"
              style={{ opacity: 0.92, textShadow: `0 1px 6px hsl(${hue} 70% 15% / 0.6)` }}
            >
              {projectMonogram(project)}
            </span>
          </>
        )}
      </span>
    </span>
  );
}
