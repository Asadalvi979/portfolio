import { readData, writeData, jsonResponse, previewWriteGuardResponse } from "@/lib/apiHelper";
import {
  normalizeTechnologies,
  sanitizeProjectFields,
} from "@/lib/project-fields";

export async function GET() {
  const projects = await readData("projects.json");
  return jsonResponse(projects);
}

export async function POST(req) {
  const previewGuard = previewWriteGuardResponse();
  if (previewGuard) return previewGuard;
  const body = await req.json();
  const projects = await readData("projects.json");
  const newId = projects.length > 0 ? Math.max(...projects.map((p) => p.id)) + 1 : 1;
  // Optional case-study fields are sanitised (local paths only, empty →
  // null/[]) and override the raw body; every other field passes through
  // exactly as before, so existing records and clients are unaffected.
  const newProject = { id: newId, ...body, ...sanitizeProjectFields(body) };
  // Stage A: a record must never be stored without a `technologies`
  // array — the dashboard list/edit form assumes one. Missing / null /
  // string values become [] (or a split list).
  newProject.technologies = normalizeTechnologies(newProject.technologies);
  projects.push(newProject);
  await writeData("projects.json", projects);
  return jsonResponse(newProject, 201);
}
