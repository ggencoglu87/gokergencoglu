import "dotenv/config";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { educationSeeds, projectSeeds, skillSeeds } from "./portfolio-content-seed.mjs";

const dryRun = process.argv.includes("--dry-run");
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is required.");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
const stats = { project: { insert: 0, skip: 0 }, education: { insert: 0, skip: 0 }, skill: { insert: 0, skip: 0 } };
const client = await pool.connect();

try {
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock($1)", [734190261]);

  for (const item of projectSeeds) {
    const found = await client.query('SELECT 1 FROM "Project" WHERE "slug" = $1', [item.slug]);
    if (found.rowCount) { stats.project.skip++; continue; }
    stats.project.insert++;
    if (dryRun) continue;
    const now = new Date();
    await client.query(`INSERT INTO "Project" (
      "id","slug","titleEn","titleTr","summaryEn","summaryTr","bodyEn","bodyTr","category","workType",
      "technologies","galleryMediaIds","status","sortOrder","createdAt","updatedAt"
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,'[]'::jsonb,'draft',$12,$13,$13)`, [
      randomUUID(), item.slug, item.titleEn, item.titleTr, item.summaryEn, item.summaryTr, item.bodyEn, item.bodyTr,
      item.category, item.workType, JSON.stringify(item.technologies), item.sortOrder ?? 0, now,
    ]);
  }

  for (const item of educationSeeds) {
    const found = await client.query(`SELECT 1 FROM "TimelineEntry"
      WHERE "kind" = $1 AND "titleEn" = $2 AND "organization" = $3`, [item.kind, item.titleEn, item.organization]);
    if (found.rowCount) { stats.education.skip++; continue; }
    stats.education.insert++;
    if (dryRun) continue;
    const now = new Date();
    await client.query(`INSERT INTO "TimelineEntry" (
      "id","kind","titleEn","titleTr","organization","location","startDate","endDate","current",
      "descriptionEn","descriptionTr","status","sortOrder","createdAt","updatedAt"
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'draft',$12,$13,$13)`, [
      randomUUID(), item.kind, item.titleEn, item.titleTr, item.organization, item.location, item.startDate, item.endDate,
      item.current, item.descriptionEn, item.descriptionTr, item.sortOrder, now,
    ]);
  }

  for (const item of skillSeeds) {
    const found = await client.query('SELECT 1 FROM "Skill" WHERE "name" = $1 AND "category" = $2', [item.name, item.category]);
    if (found.rowCount) { stats.skill.skip++; continue; }
    stats.skill.insert++;
    if (dryRun) continue;
    const now = new Date();
    await client.query(`INSERT INTO "Skill" (
      "id","name","category","descriptionEn","descriptionTr","status","sortOrder","createdAt","updatedAt"
    ) VALUES ($1,$2,$3,$4,$5,'draft',$6,$7,$7)`, [
      randomUUID(), item.name, item.category, item.descriptionEn, item.descriptionTr, item.sortOrder ?? 0, now,
    ]);
  }

  if (dryRun) await client.query("ROLLBACK");
  else await client.query("COMMIT");
  console.log(`${dryRun ? "Dry run" : "Import"} ${dryRun ? "planned" : "completed"}:`);
  for (const [kind, counts] of Object.entries(stats)) console.log(`  ${kind}: ${counts.insert} ${dryRun ? "would insert" : "inserted"}, ${counts.skip} skipped`);
} catch (error) {
  await client.query("ROLLBACK").catch(() => {});
  throw error;
} finally {
  client.release();
  await pool.end();
}
