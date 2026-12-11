/**
 * OrbitalRings — concentric hairline circles (1px, outline-variant) with
 * optional dashed orbit and celestial node dots. Pure SVG, no images.
 *
 * Used as a quiet backdrop motif behind hero / section content — never as a
 * border around text. Rings are decorative (`aria-hidden`).
 *
 * @param {object} props
 * @param {number} [props.rings=4] — number of concentric circles
 * @param {boolean} [props.withNodes=true] — small champagne/blue/silver dots on the rings
 * @param {boolean} [props.dashed=true] — one dashed orbit ring
 * @param {string} [props.className]
 */
const NODE_COLORS = ["#F5D592", "#9FCAFE", "#CED7FF", "#D8B979"];

export default function OrbitalRings({ rings = 4, withNodes = true, dashed = true, className = "" }) {
  const size = 720;
  const center = size / 2;
  const gap = center / (rings + 0.5);

  const circles = [];
  for (let i = 1; i <= rings; i += 1) {
    const r = gap * i;
    const isDashed = dashed && i === rings - 1;
    circles.push(
      <circle
        key={i}
        cx={center}
        cy={center}
        r={r}
        fill="none"
        stroke="#4D463A"
        strokeOpacity={i === rings ? 0.7 : 0.45}
        strokeWidth="1"
        strokeDasharray={isDashed ? "3 7" : undefined}
      />,
    );
  }

  // Node dots sit on ring circumferences at fixed angles (deterministic).
  const nodes = withNodes
    ? [
        { ring: 1, angle: -35 },
        { ring: 2, angle: 140 },
        { ring: 3, angle: 55 },
        { ring: 4, angle: -120 },
      ]
        .filter((n) => n.ring <= rings)
        .map((n, i) => {
          const r = gap * n.ring;
          const rad = (n.angle * Math.PI) / 180;
          return (
            <circle
              key={`node-${i}`}
              cx={center + r * Math.cos(rad)}
              cy={center + r * Math.sin(rad)}
              r={i === 0 ? 5 : 3.5}
              fill={NODE_COLORS[i % NODE_COLORS.length]}
            />
          );
        })
    : null;

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${size} ${size}`}
      className={`pointer-events-none ${className}`}
      focusable="false"
    >
      {circles}
      {nodes}
    </svg>
  );
}
