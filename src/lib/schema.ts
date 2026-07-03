import { getDb } from "./db";
import { seedData } from "./seed-data";

export async function ensureTableAndSeed() {
  const sql = getDb();

  await sql`
    CREATE TABLE IF NOT EXISTS capabilities (
      id SERIAL PRIMARY KEY,
      sort_order INTEGER NOT NULL,
      capability TEXT NOT NULL,
      type TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      legacy_exists TEXT NOT NULL DEFAULT 'TBD',
      legacy_replaced TEXT NOT NULL DEFAULT '',
      num_clients TEXT NOT NULL DEFAULT '',
      revenue TEXT NOT NULL DEFAULT '',
      impl_weeks TEXT NOT NULL DEFAULT '',
      platform_spend TEXT NOT NULL DEFAULT '',
      resources TEXT NOT NULL DEFAULT '',
      commentary TEXT NOT NULL DEFAULT ''
    )
  `;

  const result = await sql`SELECT COUNT(*) as count FROM capabilities`;
  const count = parseInt(result[0].count, 10);

  if (count === 0) {
    for (let i = 0; i < seedData.length; i++) {
      const row = seedData[i];
      await sql`
        INSERT INTO capabilities (sort_order, capability, type, description, legacy_exists, legacy_replaced, num_clients, revenue, impl_weeks, platform_spend, resources, commentary)
        VALUES (${i + 1}, ${row.capability}, ${row.type}, ${row.description}, ${row.legacyExists}, ${row.legacyReplaced}, ${row.numClients}, ${row.revenue}, ${row.implWeeks}, ${row.platformSpend}, ${row.resources}, ${row.commentary})
      `;
    }
  }
}
