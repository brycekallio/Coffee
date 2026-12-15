import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
config({ path: ".env.local" });
const s = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const oid = "f5626cb1-59ca-4a63-b13d-f416ffca3b6b";

// Granola note ids for meetings that were interviews
const INTERVIEW_IDS = [
  "4364adcd-9ee4-47d2-be7d-a94c9dbb11b7", // FTI Round 1
  "a3f2dab5-a7f8-4531-8c0a-d190db87c97d", // A&M Interview Rd. 1
  "34c9aee7-e355-42a8-82a5-562bbab20b65", // McKinsey RD. 1
  "e3b649ad-7b2d-42c6-8f6a-9f70df562694", // McKinsey Interview #2
  "28d65a37-e9f8-403d-954b-de9da0f02146", // FTI Superday Room 3
  "734a92fa-a460-472c-a61e-0cbed2435d11", // FTI Superday Room 1
  "6467fe57-843f-4e25-9884-dd95c4ff1962", // A&M Final Round
  "05895c0c-ce0a-4c46-8612-9ea309f27aa7", // A&M Behavioral
  "aff714ee-e0d8-4a26-8aec-48843faff179", // FTI M&A Interview
];

// contacts whose ONLY granola meetings were interviews -> delete whole contact
const INTERVIEW_ONLY = ["Ben", "Christine Tasker", "Theobald", "Nicole Costaldo", "Caroline Kugler", "Sean Kracklauer"];

const { data: contacts } = await s.from("contacts").select("id,first_name,last_name").eq("owner_id", oid);

// 1) delete contact_meetings rows pointing at interview granola notes
for (const gid of INTERVIEW_IDS) {
  const { data: rows } = await s.from("contact_meetings").select("id,contact_id,title")
    .eq("owner_id", oid).ilike("notes", `%${gid}%`);
  for (const r of rows || []) {
    const { error } = await s.from("contact_meetings").delete().eq("id", r.id);
    console.log("del meeting:", r.title, error?.message || "ok");
  }
}

// 2) delete interview-only contacts (meetings already gone; also cascades anything left)
for (const name of INTERVIEW_ONLY) {
  const c = contacts.find((x) => `${x.first_name} ${x.last_name || ""}`.trim() === name || x.first_name === name);
  if (!c) { console.log("not found:", name); continue; }
  const { count } = await s.from("contact_meetings").select("*", { count: "exact", head: true }).eq("contact_id", c.id);
  if (count > 0) { console.log("KEEP (still has meetings):", name, count); continue; }
  const { error } = await s.from("contacts").delete().eq("id", c.id);
  console.log("del contact:", name, error?.message || "ok");
}
console.log("DONE");
