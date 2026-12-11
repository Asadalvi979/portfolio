/**
 * Nebula — atmospheric radial-gradient layers in champagne, celestial blue
 * and starlight silver at low opacity. Pure CSS, no images.
 *
 * The design system forbids heavy drop shadows and neon glows; nebulae stay
 * faint (default peak opacity ~0.10) so text on top keeps WCAG AA contrast.
 *
 * @param {object} props
 * @param {"mixed" | "champagne" | "blue" | "silver"} [props.variant="mixed"]
 * @param {"subtle" | "default" | "strong"} [props.intensity="default"]
 * @param {boolean} [props.drift=false] — slow ±16px ambient drift (transform
 *   only, 48s; Origin/Galaxy skies only). Disabled under reduced motion
 *   by globals.css. Never enabled on dense-text pages.
 * @param {string} [props.className]
 */
const BLOBS = {
  mixed: [
    { left: "-12%", top: "-18%", size: 640, color: "245, 213, 146", peak: 0.1 },
    { left: "62%", top: "-10%", size: 560, color: "159, 202, 254", peak: 0.09 },
    { left: "30%", top: "58%", size: 520, color: "206, 215, 255", peak: 0.07 },
  ],
  champagne: [
    { left: "-10%", top: "-15%", size: 620, color: "245, 213, 146", peak: 0.1 },
    { left: "58%", top: "52%", size: 480, color: "216, 185, 121", peak: 0.08 },
  ],
  blue: [
    { left: "-8%", top: "-12%", size: 600, color: "159, 202, 254", peak: 0.1 },
    { left: "60%", top: "48%", size: 500, color: "141, 184, 235", peak: 0.08 },
  ],
  silver: [
    { left: "-10%", top: "-15%", size: 620, color: "206, 215, 255", peak: 0.09 },
    { left: "55%", top: "55%", size: 480, color: "224, 226, 240", peak: 0.06 },
  ],
};

const INTENSITY = { subtle: 0.6, default: 1, strong: 1.5 };

export default function Nebula({ variant = "mixed", intensity = "default", drift = false, className = "" }) {
  const blobs = BLOBS[variant] ?? BLOBS.mixed;
  const factor = INTENSITY[intensity] ?? 1;

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${drift ? "animate-nebula-drift" : ""} ${className}`}>
      {blobs.map((blob, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            left: blob.left,
            top: blob.top,
            width: blob.size,
            height: blob.size,
            background: `radial-gradient(circle, rgba(${blob.color}, ${Math.min(
              blob.peak * factor,
              0.22,
            )}) 0%, rgba(${blob.color}, 0) 65%)`,
            filter: "blur(2px)",
          }}
        />
      ))}
    </div>
  );
}
