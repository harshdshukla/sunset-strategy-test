import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureTableAndSeed } from "@/lib/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureTableAndSeed();
  const sql = getDb();
  const rows = await sql`SELECT * FROM capabilities ORDER BY sort_order ASC`;
  return NextResponse.json(rows);
}
