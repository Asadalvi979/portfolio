import { readData, writeData, jsonResponse, previewWriteGuardResponse } from "@/lib/apiHelper";
import {
  normalizeTechnologies,
  sanitizeProjectFields,
} from "@/lib/project-fields";

export async function GET(_, { params }) {
  const projects = await readData("projects.json");
  const project = projects.find((p) => p.id === Number(params.id));
  if (!project) return jsonResponse({ error: "Not found" }, 404);
  return jsonResponse(project);
}

export async function PUT(req, { params }) {
  const previewGuard = previewWriteGuardResponse();
  if (previewGuard) return previewGuard;
  const body = await req.json();
  const projects = await readData("projects.json");
  const idx = projects.findIndex((p) => p.id === Number(params.id));
  if (idx === -1) return jsonResponse({ error: "Not found" }, 404);
  projects[idx] = { ...projects[idx], ...body, ...sanitizeProjectFields(body) };
  // Stage A: same guarantee as POST — after any edit the stored record
  // carries a real `technologies` array, so the dashboard can never meet
  // a missing / null / string value again.
  projects[idx].technologies = normalizeTechnologies(
    projects[idx].technologies
  );
  await writeData("projects.json", projects);
  return jsonResponse(projects[idx]);
}

export async function DELETE(_, { params }) {
  const previewGuard = previewWriteGuardResponse();
  if (previewGuard) return previewGuard;
  let projects = await readData("projects.json");
  projects = projects.filter((p) => p.id !== Number(params.id));
  await writeData("projects.json", projects);
  return jsonResponse({ success: true });
}
