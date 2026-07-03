import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

const ALLOWED_FIELDS = [
  "description",
  "legacy_exists",
  "legacy_replaced",
  "num_clients",
  "revenue",
  "impl_weeks",
  "platform_spend",
  "resources",
  "commentary",
] as const;

type AllowedField = (typeof ALLOWED_FIELDS)[number];

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = parseInt(params.id, 10);
  const body = await request.json();

  const field = Object.keys(body)[0];
  if (!ALLOWED_FIELDS.includes(field as AllowedField)) {
    return NextResponse.json({ error: "Invalid field" }, { status: 400 });
  }

  const value = body[field];
  const sql = neon(process.env.DATABASE_URL!, {
    fetchOptions: { cache: "no-store" },
  });

  // Field name is safe (whitelisted above) so it's inlined into the SQL text.
  // Value and id are bound parameters ($1, $2) to prevent injection.
  await sql.query(`UPDATE capabilities SET ${field} = $1 WHERE id = $2`, [value, id]);

  return NextResponse.json({ success: true });
}
