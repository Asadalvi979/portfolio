/**
 * SectionHeading — the shared section header from the screens:
 * mono champagne eyebrow ("Destination 01 · Project Galaxy"), Cormorant
 * headline, optional supporting copy in warm text.
 *
 * @param {object} props
 * @param {string} [props.eyebrow] — mono label, e.g. "Destination 01 · Project Galaxy"
 * @param {React.ReactNode} props.title — Cormorant headline
 * @param {string} [props.description] — supporting body-lg copy
 * @param {"display" | "headline"} [props.size="display"] — display-md (48px) or headline-lg (36px)
 * @param {"left" | "center"} [props.align="left"]
 */
export default function SectionHeading({
  eyebrow,
  title,
  description,
  size = "display",
  align = "left",
}) {
  const alignClass = align === "center" ? "items-center text-center" : "items-start text-left";
  const titleClass =
    size === "headline"
      ? "font-headline text-headline-lg-mobile md:text-headline-lg"
      : "font-display text-display-md-mobile md:text-display-md";

  return (
    <div className={`flex flex-col gap-4 ${alignClass}`}>
      {eyebrow ? (
        <span className="font-label text-label-md text-universe-primary">{eyebrow}</span>
      ) : null}
      <h2 className={`${titleClass} text-universe-on-surface text-balance`}>{title}</h2>
      {description ? (
        <p className="max-w-2xl font-body text-body-lg text-universe-on-surface-variant text-pretty">
          {description}
        </p>
      ) : null}
    </div>
  );
}
