import { readData, writeData, jsonResponse, previewWriteGuardResponse } from "@/lib/apiHelper";

export async function GET() {
  const data = await readData("certifications.json");
  return jsonResponse(data);
}

export async function POST(req) {
  const previewGuard = previewWriteGuardResponse();
  if (previewGuard) return previewGuard;
  const body = await req.json();
  const data = await readData("certifications.json");
  data.push(body);
  await writeData("certifications.json", data);
  return jsonResponse(body, 201);
}
