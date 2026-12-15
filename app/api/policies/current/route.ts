import { NextResponse } from "next/server";
import { connection } from "next/server";
import { policyRelease } from "@/lib/server/policy-release";

export async function GET() {
  await connection();
  const release = policyRelease();
  return NextResponse.json({ version: release?.version ?? null }, { headers: { "Cache-Control": "no-store" } });
}
