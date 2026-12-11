import { NextResponse } from "next/server";
import answers from "../../../../../data/answers.json";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = (answers as Record<string, { short: string; detailed: string }>)[id];
  if (!a) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(a, { headers: { "Cache-Control": "public, max-age=3600" } });
}
