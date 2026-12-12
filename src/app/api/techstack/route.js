import { readData, writeData, jsonResponse, previewWriteGuardResponse } from "@/lib/apiHelper";

export async function GET() {
  const techStack = await readData("techStack.json");
  return jsonResponse(techStack);
}

export async function PUT(req) {
  const previewGuard = previewWriteGuardResponse();
  if (previewGuard) return previewGuard;
  const body = await req.json();
  await writeData("techStack.json", body);
  return jsonResponse(body);
}
