import { NextResponse } from "next/server";
import { ensureTableAndSeed } from "@/lib/schema";

export const dynamic = "force-dynamic";

export async function POST() {
  await ensureTableAndSeed();
  return NextResponse.json({ success: true, message: "Database seeded" });
}
