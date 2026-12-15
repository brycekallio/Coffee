// Insert plan.json contacts + meetings into Bryce's Coffee account. Idempotent:
// reuses an existing contact with the same first+last name for the owner, and
// skips meetings whose title already exists on that contact.
// Usage: node apply-granola-plan.mjs [--dry-run]
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { config } from "dotenv";

config({ path: ".env.local" });
const BASE = "/Users/brycekallio/Documents/Build/Projects/Coffee/assets/granola-export";
const plan = JSON.parse(readFileSync(`${BASE}/plan.json`, "utf8"));
const dry = process.argv.includes("--dry-run");

const sb = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const { data: existing } = await sb.from("contacts")
  .select("id,first_name,last_name")
  .eq("owner_id", plan.owner_id);
const byName = new Map(existing.map((c) => [`${c.first_name}|${c.last_name || ""}`, c.id]));

async function findOrCreateContact(row) {
  const key = `${row.first_name}|${row.last_name || ""}`;
  if (byName.has(key)) return { id: byName.get(key), created: false };
  const { key: _k, meetings: _m, granola_keys: _g, ...cols } = row;
  const { data, error } = await sb.from("contacts")
    .insert({ ...cols, owner_id: plan.owner_id }).select("id").single();
  if (error) throw new Error(`contact insert failed for ${row.first_name}: ${error.message}`);
  byName.set(key, data.id);
  return { id: data.id, created: true };
}

async function insertMeetings(contactId, meetings) {
  const { data: have } = await sb.from("contact_meetings")
    .select("title").eq("contact_id", contactId);
  const haveTitles = new Set((have || []).map((m) => m.title));
  let n = 0;
  for (const m of meetings) {
    const { granola_id, ...cols } = m;
    if (haveTitles.has(cols.title)) continue;
    const { error } = await sb.from("contact_meetings")
      .insert({ ...cols, owner_id: plan.owner_id, contact_id: contactId });
    if (error) throw new Error(`meeting insert failed (${granola_id}): ${error.message}`);
    n++;
  }
  return n;
}

if (dry) {
  console.log(`DRY RUN: ${plan.contacts.length} contacts, ${Object.keys(plan.existing_meetings).length} existing-contact meeting sets`);
  process.exit(0);
}

let made = 0, mtgs = 0;
for (const c of plan.contacts) {
  const { id, created } = await findOrCreateContact(c);
  const n = await insertMeetings(id, c.meetings);
  made += created ? 1 : 0; mtgs += n;
  console.log(`${created ? "+" : "="} ${c.first_name} ${c.last_name || ""} (${id}) +${n} meetings`);
  await sleep(120);
}
for (const [contactId, ms] of Object.entries(plan.existing_meetings)) {
  const n = await insertMeetings(contactId, ms);
  mtgs += n;
  console.log(`= existing ${contactId} +${n} meetings`);
}
console.log(`DONE: ${made} contacts created, ${mtgs} meetings inserted`);
