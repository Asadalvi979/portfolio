import { getSafeLiveUrl, getSafeSourceUrl } from "@/lib/project-links";
import UniverseButton from "./UniverseButton";

/**
 * ProjectLinkButtons — Live Demo / Source Code actions for one project,
 * rendered ONLY when the stored URL passes the link-safety allow-list
 * (see src/lib/project-links.js). An unsafe or missing URL renders NO
 * button at all — never a misleading link, never a "#" placeholder.
 *
 * @param {object} props
 * @param {object} props.project
 * @param {"primary" | "secondary"} [props.liveVariant="primary"]
 */
export default function ProjectLinkButtons({ project, liveVariant = "primary" }) {
  const liveUrl = getSafeLiveUrl(project);
  const sourceUrl = getSafeSourceUrl(project);
  if (!liveUrl && !sourceUrl) return null;

  return (
    <div className="flex flex-wrap gap-3">
      {liveUrl ? (
        <UniverseButton
          variant={liveVariant}
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          View Live Demo
          <span aria-hidden="true">↗</span>
        </UniverseButton>
      ) : null}
      {sourceUrl ? (
        <UniverseButton
          variant="secondary"
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Source Code
          <span aria-hidden="true">{"</>"}</span>
        </UniverseButton>
      ) : null}
    </div>
  );
}
