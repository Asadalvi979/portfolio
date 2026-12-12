import { readData } from "@/lib/apiHelper";
import AboutClient from "./AboutClient";

export const dynamic = "force-dynamic";

export default async function About() {
  const [profile, education] = await Promise.all([
    readData("profile.json"),
    readData("education.json"),
  ]);

  return (
    <AboutClient
      profile={profile && typeof profile === "object" ? profile : {}}
      educationData={Array.isArray(education) ? education : []}
    />
  );
}
