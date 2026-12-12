export const metadata = {
  title: "Projects — Full Stack & Web Applications",
  // Stage 7 (Stage 6 remaining risk): the description is generic and
  // never names projects — with zero published projects it must not
  // claim CampNect, FoodLynk or Green Mart exist. The live project
  // titles appear on the page itself, from the data.
  description:
    "A showcase of full-stack web applications by Asadullah Sadiq — each project opens into its own world.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Projects by Asadullah Sadiq — Full Stack Developer",
    description:
      "Full-stack web applications by Asadullah Sadiq — each project opens into its own world.",
    url: "/projects",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Projects by Asadullah Sadiq" }],
  },
};

export default function ProjectsLayout({ children }) {
  return children;
}
