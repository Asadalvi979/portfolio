import { readData, writeData, jsonResponse } from "@/lib/apiHelper";
import { sanitizeProjectFields } from "@/lib/project-fields";

export async function GET() {
  const projects = await readData("projects.json");
  return jsonResponse(projects);
}

export async function POST(req) {
  const body = await req.json();
  const projects = await readData("projects.json");
  const newId = projects.length > 0 ? Math.max(...projects.map((p) => p.id)) + 1 : 1;
  // Optional case-study fields are sanitised (local paths only, empty →
  // null/[]) and override the raw body; every other field passes through
  // exactly as before, so existing records and clients are unaffected.
  const newProject = { id: newId, ...body, ...sanitizeProjectFields(body) };
  projects.push(newProject);
  await writeData("projects.json", projects);
  return jsonResponse(newProject, 201);
}
