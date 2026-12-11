import { readData } from "@/lib/apiHelper";
import ExperienceClient from "./ExperienceClient";

export const dynamic = "force-dynamic";

export default async function Experience() {
  const [experienceData, educationData, certificationData] = await Promise.all([
    readData("experience.json"),
    readData("education.json"),
    readData("certifications.json"),
  ]);

  return (
    <ExperienceClient
      experienceData={Array.isArray(experienceData) ? experienceData : []}
      educationData={Array.isArray(educationData) ? educationData : []}
      certificationData={Array.isArray(certificationData) ? certificationData : []}
    />
  );
}
