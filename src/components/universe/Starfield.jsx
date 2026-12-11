/**
 * Starfield — deterministic star field, CSS/SVG only (no canvas, no images).
 *
 * Stars are positioned by a seeded pseudo-random generator (mulberry32), so
 * server and client render identically and the field never shifts between
 * renders. Twinkle is an opacity-only animation; `prefers-reduced-motion`
 * neuters it globally (see globals.css).
 *
 * @param {object} props
 * @param {"sparse" | "default" | "dense"} [props.density="default"]
 * @param {number} [props.seed=7] — change to get a different (stable) sky
 * @param {boolean} [props.drift=false] — slow ±8px sky drift (transform
 *   only, 90s; Origin/Galaxy skies only). Disabled under reduced motion
 *   by globals.css.
 * @param {string} [props.className]
 */
export default function Starfield({ density = "default", seed = 7, drift = false, className = "" }) {
  const counts = { sparse: 40, default: 90, dense: 160 };
  const count = counts[density] ?? counts.default;

  // Seeded PRNG: mulberry32. Deterministic across renders and environments.
  const stars = [];
  let state = seed >>> 0;
  const rand = () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  for (let i = 0; i < count; i += 1) {
    const x = rand() * 100;
    const y = rand() * 100;
    const size = rand() < 0.12 ? 2 : 1; // a few brighter stars
    const tint = rand();
    const color =
      tint < 0.7 ? "#E0E2F0" : tint < 0.88 ? "#F5D592" : "#9FCAFE";
    const twinkles = rand() < 0.55;
    stars.push({
      key: i,
      x,
      y,
      size,
      color,
      twinkles,
      duration: 3 + rand() * 4, // 3–7s
      delay: rand() * 5,
      baseOpacity: 0.35 + rand() * 0.5,
    });
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${drift ? "animate-starfield-drift" : ""} ${className}`}
    >
      {stars.map((star) => (
        <span
          key={star.key}
          className={star.twinkles ? "animate-twinkle absolute rounded-full" : "absolute rounded-full"}
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: star.size,
            height: star.size,
            backgroundColor: star.color,
            opacity: star.baseOpacity,
            ...(star.twinkles
              ? {
                  animationDuration: `${star.duration}s`,
                  animationDelay: `${star.delay}s`,
                }
              : {}),
          }}
        />
      ))}
    </div>
  );
}
