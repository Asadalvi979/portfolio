import { Cormorant, Lato, Spline_Sans_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";
import LayoutContent from "@/components/LayoutContent";
import { readData } from "@/lib/apiHelper";
import { hasPublishedPosts } from "@/lib/journal";

// Digital Universe typography (design-system MD):
// Cormorant — display/headlines; Lato — body/nav; Spline Sans Mono — labels.
// display: swap; latin subset. System fallbacks (Georgia / system sans /
// ui-monospace) are declared in tailwind.config.js font families.
const cormorant = Cormorant({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-display",
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-body",
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-label",
});

const SITE_URL = "https://www.asadullahsadiq.me";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Asadullah Sadiq | Full Stack Developer in Sahiwal, Pakistan",
    template: "%s | Asadullah Sadiq",
  },
  description:
    // Stage A: stack wording matches the verified data only — skills.json /
    // techStack.json / projects.json list HTML, CSS, JavaScript, Bootstrap,
    // Django, PHP, MySQL, SQLite, C++, Python. React / Next.js /
    // TypeScript / MongoDB are NOT in his verified stack, so they are not
    // claimed here (the site itself runs on Next.js, but that is the
    // implementation detail, not his skill claim).
    "Asadullah Sadiq — Full Stack Developer in Sahiwal, Pakistan, building scalable web applications with Django, PHP, JavaScript, and MySQL. Available for freelance projects and full-time opportunities.",
  keywords: [
    "Asadullah Sadiq",
    "Full Stack Developer in Sahiwal",
    "Web Developer in Sahiwal",
    "Web Developer in Pakistan",
    "Sahiwal",
    "Software Engineer",
    "Full Stack Developer",
    "Web Developer",
    "Freelance Web Developer",
    "PHP Developer",
    "Django Developer",
    "Portfolio",
  ],
  authors: [{ name: "Asadullah Sadiq", url: SITE_URL }],
  creator: "Asadullah Sadiq",
  alternates: {
    canonical: "/",
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "Asadullah Sadiq | Full Stack Developer in Sahiwal, Pakistan",
    description:
      "Building meaningful digital experiences through code & innovation. Full Stack Developer in Sahiwal, Pakistan.",
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Asadullah Sadiq — Portfolio",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Asadullah Sadiq — Full Stack Developer in Sahiwal, Pakistan",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Asadullah Sadiq | Full Stack Developer in Sahiwal, Pakistan",
    description:
      "Building meaningful digital experiences through code & innovation.",
    creator: "@AsadullahSadiq_",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Asadullah Sadiq",
  url: SITE_URL,
  email: "mailto:asadullahsadiqalvi@gmail.com",
  jobTitle: "Full Stack Developer",
  description:
    "Asadullah Sadiq is a Full Stack Developer in Sahiwal, Pakistan, building scalable web applications with Django, PHP, JavaScript, and MySQL.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Sahiwal",
    addressRegion: "Punjab",
    addressCountry: "PK",
  },
  homeLocation: {
    "@type": "Place",
    name: "Sahiwal, Pakistan",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Sahiwal",
      addressRegion: "Punjab",
      addressCountry: "PK",
    },
  },
  areaServed: [
    { "@type": "City", name: "Sahiwal" },
    { "@type": "Country", name: "Pakistan" },
  ],
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Riphah International University",
  },
  knowsAbout: [
    "Full Stack Development",
    "Web Development",
    "JavaScript",
    "Bootstrap",
    "Django",
    "PHP",
    "MySQL",
    "C++",
  ],
  sameAs: [
    "https://github.com/Asadalvi979",
    "https://www.linkedin.com/in/asadullah-sadiq/",
    "https://x.com/AsadullahSadiq_",
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Asadullah Sadiq — Portfolio",
  url: SITE_URL,
  author: { "@type": "Person", name: "Asadullah Sadiq" },
};

export default async function RootLayout({ children }) {
  // Stage 2 shared chrome data (server-read once per render; readData is
  // cached 30s and falls back to src/data JSON locally, Redis in prod):
  // - hasJournal: true only when >= 1 post is published — the Journal is
  //   hidden from nav / map / footer at 0 posts and appears automatically
  //   when the first post is published (see src/lib/journal.js).
  // - profile + socials: verified contact details for the footer, from
  //   profile.json / socials.json — never Stitch placeholder copy.
  const [journalLive, profile, socials] = await Promise.all([
    hasPublishedPosts(),
    readData("profile.json"),
    readData("socials.json"),
  ]);
  const chrome = {
    hasJournal: journalLive,
    profile: profile ?? {},
    socials: Array.isArray(socials) ? socials : [],
  };

  return (
    <html lang="en" className="dark">
      <body
        className={`${cormorant.variable} ${lato.variable} ${splineSansMono.variable} ${lato.className}`}
        style={{
          // Aliases so existing components using --font-heading / --font-code
          // keep resolving until later stages replace them.
          "--font-heading": "var(--font-display)",
          "--font-code": "var(--font-label)",
        }}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <LayoutContent chrome={chrome}>{children}</LayoutContent>
        <Analytics />
      </body>
    </html>
  );
}
