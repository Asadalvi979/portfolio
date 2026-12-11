import { planetHue, projectMonogram } from "@/lib/project-links";

/**
 * PlanetEmblem — a project's planet: a CSS/SVG gradient orb in the hue
 * derived deterministically from the project id, with a thin orbital ring
 * and the project's monogram in Cormorant. No binary images, no hotlinked
 * Stitch art; the same project always renders the same planet.
 *
 * @param {object} props
 * @param {object} props.project
 * @param {"sm" | "md" | "lg" | "xl"} [props.size="md"]
 * @param {boolean} [props.selected=false] — selected planets get a
 *   champagne ring + glow so selected-world state is visible at a glance.
 * @param {string} [props.className]
 */
const SIZES = {
  sm: { orb: "h-12 w-12", text: "text-title-md", ring: "h-[68px] w-[68px]" },
  md: { orb: "h-20 w-20", text: "text-headline-md", ring: "h-[104px] w-[104px]" },
  lg: { orb: "h-28 w-28", text: "text-display-md-mobile", ring: "h-[152px] w-[152px]" },
  xl: { orb: "h-40 w-40", text: "text-display-md", ring: "h-[216px] w-[216px]" },
};

export default function PlanetEmblem({ project, size = "md", selected = false, className = "" }) {
  const hue = planetHue(project);
  const s = SIZES[size] ?? SIZES.md;
  const gradient = `radial-gradient(circle at 32% 28%, hsl(${hue} 85% 78%) 0%, hsl(${hue} 70% 58%) 42%, hsl(${hue} 65% 32%) 78%, hsl(${hue} 70% 20%) 100%)`;

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
    >
      {/* Orbital ring — tilted ellipse, champagne when selected. */}
      <span
        className={`absolute rounded-[50%] border ${
          selected ? "border-universe-primary/80" : "border-universe-on-surface/25"
        } ${s.ring}`}
        style={{ transform: "rotate(-18deg) scaleY(0.42)" }}
      />
      <span
        className={`relative flex items-center justify-center rounded-full font-headline text-universe-surface-container-lowest ${s.orb} ${s.text} ${
          selected ? "ring-2 ring-universe-primary ring-offset-2 ring-offset-universe-surface-container-lowest" : ""
        }`}
        style={{ background: gradient, boxShadow: selected ? `0 0 32px hsl(${hue} 80% 55% / 0.45)` : `0 0 18px hsl(${hue} 70% 45% / 0.25)` }}
      >
        {projectMonogram(project)}
      </span>
    </span>
  );
}
