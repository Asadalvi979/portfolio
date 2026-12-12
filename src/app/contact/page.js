import { readData } from "@/lib/apiHelper";
import ContactClient from "./ContactClient";

// Contact details come from the dashboard-managed data files and can
// change, so this page renders per-request instead of being frozen at
// build time.
export const dynamic = "force-dynamic";

export default async function Contact() {
  const [profile, socials] = await Promise.all([
    readData("profile.json"),
    readData("socials.json"),
  ]);

  return (
    <ContactClient
      profile={profile && typeof profile === "object" ? profile : {}}
      socials={Array.isArray(socials) ? socials : []}
    />
  );
}
