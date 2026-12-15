import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
config({ path: ".env.local" });
const s = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const oid = "f5626cb1-59ca-4a63-b13d-f416ffca3b6b";

// [first, last, company, title, linkedin_url]
const people = [
  ["Richard", "Terry-Lloyd", "Netlify", "Chief Customer Officer", "https://linkedin.com/in/richardterrylloyd"],
  ["Carly", "Brantz", "Netlify", "Chief Marketing Officer", "https://linkedin.com/in/carlybrantz"],
  ["Lily", "Scott", "Palantir", "Forward Deployed Engineer", "https://linkedin.com/in/lily-scott-tech"],
  ["Ethan", "Meyer", "BCG", "Consultant", "https://linkedin.com/in/ethan-meyer-618943ab"],
  ["Mason", "Levy", "Bain", "Associate Consultant", "https://linkedin.com/in/masonalevy"],
  ["Sam", "Thompson", "McKinsey", "Business Analyst", "https://www.linkedin.com/in/sam-thompson2"],
  ["Sena", "Kavi", "McKinsey", "Business Analyst", "https://www.linkedin.com/in/sena-kavi"],
  ["Mitali", "Desai", "McKinsey", "Senior Analyst, Leeds Consulting Group", "https://www.linkedin.com/in/mitali-desai"],
  ["Brennan", "Baker", "McKinsey", "Incoming Business Analyst", "https://linkedin.com/in/brennan-baker-co"],
  ["Ari", "Erlich", "McKinsey", "Incoming Business Analyst", "https://linkedin.com/in/ariana-erlich"],
  ["Cade", "Nierling", "Bain", "Incoming Associate Consultant Intern", "https://linkedin.com/in/cade-nierling"],
  ["Logan", "Blair", "Bain", "Incoming Associate Consultant Intern", "https://linkedin.com/in/loganblair14"],
  ["Sage", "Wynja", "Bain", "Incoming Associate Consultant Intern", "https://linkedin.com/in/sagewynja"],
  ["Carter", "Smith", "Anduril", "GNC Engineering Intern", "https://linkedin.com/in/carter-smith-477302295"],
  ["Raed", "Gyekis", "Anduril", "Director, Unmanned Group 4/5 Rotorcraft", "https://linkedin.com/in/raed-gyekis"],
  ["Max", "Lane", "Lockheed Martin / Palantir", "SWE Intern, CU Boulder CS", "https://linkedin.com/in/maxwell-j-lane"],
  ["Parker", "Ortanes", "Canaccord Genuity", "Incoming IB Summer Analyst", "https://linkedin.com/in/parker-ortanes"],
  ["Jack", "Ogren", "Piper Sandler", "Incoming IB Summer Analyst", "https://linkedin.com/in/jackogren"],
  ["Robelle", "Abai", "Rothschild", "Incoming IB Summer Analyst?", "https://linkedin.com/in/robelleabai"],
  ["Dylan", "Sherman", "Rothschild", "Incoming IB Summer Analyst", "https://linkedin.com/in/dylan-sherman1"],
  ["Ryan", "Markus", "Citi", "Technology Corporate Banking Analyst", "https://linkedin.com/in/ryanmarkus9"],
  ["Blake", "Dickey", "Neo4j", "Senior Director of Partners", "https://www.linkedin.com/in/blakedickey"],
  ["Connor", "Elliott", "Woodline Partners", "Research Associate", null],
  ["Cade", "Littlefield", "CU Boulder Leeds", "Finance & Real Estate Honors", "https://linkedin.com/in/cade-littlefield"],
  ["Nick", "Theroux", "Citi (incoming)", "Incoming IB Analyst, M&A — Boston College '27", "https://linkedin.com/in/nick-theroux-190034266"],
  ["Alex", "Theroux", "SMBC", "Global Trade Finance Analyst — Cornell '26", "https://linkedin.com/in/alex-theroux"],
  ["Sampreet", "Bheemireddy", "NYU Stern", "Finance & Mathematics, Class of 2029", "https://linkedin.com/in/sampreetbheemi"],
];

const { data: existing } = await s.from("contacts").select("id,first_name,last_name").eq("owner_id", oid);
const have = new Set(existing.map((c) => `${c.first_name}|${c.last_name || ""}`));

let made = 0, skipped = 0;
for (const [first, last, company, title, linkedin_url] of people) {
  if (have.has(`${first}|${last}`)) { console.log("skip (exists):", first, last); skipped++; continue; }
  const { data, error } = await s.from("contacts").insert({
    owner_id: oid, first_name: first, last_name: last, company, title, linkedin_url,
  }).select("id").single();
  if (error) { console.log("ERR", first, last, error.message); continue; }
  made++;
  console.log("+", first, last, "|", company);
}
console.log(`DONE: ${made} created, ${skipped} skipped`);
