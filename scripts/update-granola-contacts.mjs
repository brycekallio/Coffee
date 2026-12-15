import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
config({ path: ".env.local" });
const s = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const oid = "f5626cb1-59ca-4a63-b13d-f416ffca3b6b";
const U = async (id, cols) => {
  const { error } = await s.from("contacts").update(cols).eq("id", id).eq("owner_id", oid);
  if (error) console.log("ERR", id, error.message);
};

await U("b3fcd098-7757-4993-9e18-b34ac7ac88cb", { linkedin_url: "https://www.linkedin.com/in/alex-harrington-gs" });
await U("4e879f7e-b797-4346-b203-cb7817a5fab9", { company: "Deloitte", title: "GTM Strategy & Co-Ventures", linkedin_url: "https://www.linkedin.com/in/-anant-gupta" });
await U("e81731a7-4966-431b-855e-147542016424", { company: "J.P. Morgan Private Bank", title: "Analyst", linkedin_url: "https://www.linkedin.com/in/andie-berman" });
await U("3510c9df-0623-43df-bf25-63984f61de19", { company: "J.P. Morgan Private Bank", title: "Investment Adviser Representative" });
await U("ef5d8548-ea0a-4026-9cbe-45f409e849f0", { company: "J.P. Morgan Private Bank", title: "USPB Analyst", linkedin_url: "https://www.linkedin.com/in/bella-galbo-97a4a4220" });
await U("6e393b02-f0db-4fc5-b512-7981e6dd4e48", { title: "Data & Analytics Director", linkedin_url: "https://www.linkedin.com/in/benjamin-fung" });
await U("c8141c23-e55d-4780-97bb-bca61f908fbc", { last_name: "Kugler", title: "Senior Director, Data & Analytics", linkedin_url: "https://www.linkedin.com/in/caroline-kugler" });
await U("3fde8400-c605-4bc8-9a69-23283cb48f81", { last_name: "Gallello (Pokora)", title: "Lead Early Talent Recruiter", linkedin_url: "https://www.linkedin.com/in/francheska-pokora" });
await U("4a1d582e-3a51-4327-98d9-2dd4ffc1e61b", { company: "J.P. Morgan Private Bank", title: "Executive Director, Market Team Lead", linkedin_url: "https://www.linkedin.com/in/jeffrey-c-hood-92a30017" });
await U("aa3031e2-8b84-4d53-a115-aa005cf41f46", { last_name: "Wetzold", title: "Managing Director, Global Head of Strategy & Product, FTI AI", linkedin_url: "https://www.linkedin.com/in/kylewetzold" });
await U("122a3708-2e88-40ff-a616-d7218682e24f", { company: "Volley Solutions / CU Leeds", title: "Founder & CEO, Volley Solutions; Leeds Instructor", linkedin_url: "https://linkedin.com/in/matthewjohnbrady" });
await U("feaa9bed-8b30-4b86-99ce-6c3de28c1bac", { title: "Senior Managing Director, Data & Analytics", linkedin_url: "https://linkedin.com/in/costaldo" });
await U("97fd6f4f-c7b3-49aa-9394-2ac220f28a60", { company: "McKinsey & Company", title: "Senior Business Analyst", linkedin_url: "https://linkedin.com/in/rebecca-litton" });
await U("410545f0-f110-4d5f-9961-71b4423e5812", { last_name: "Schoenauer", company: "Ares Management (ex-JPMorgan)", title: "Investment Analyst", linkedin_url: "https://www.linkedin.com/in/emmaschoenauer" });
await U("4a3e49a6-7c34-4199-bfc4-0c7e598b6671", { last_name: "Griswold", title: "Senior Innovation & Strategy Specialist, CoVentures", linkedin_url: "https://www.linkedin.com/in/jack-griswold1" });
await U("09db1c21-6093-4acf-9ca4-112b90dc2c2b", { first_name: "Jessica", last_name: "Baumgarten", company: "CU Boulder Leeds", title: "Associate Director, Career Coaching", linkedin_url: "https://www.linkedin.com/in/jessica-baumgarten" });
await U("04a63c37-531d-42d8-9c55-f3a4107bfe87", { first_name: "Jonny", title: "Senior Associate, CPI", linkedin_url: "https://www.linkedin.com/in/jonny-cogwell" });
await U("938cdc2c-36d9-462f-b0bd-3ac918cb9746", { title: "CPI Analyst", linkedin_url: "https://www.linkedin.com/in/laineygarside" });
await U("dc38a3e4-1564-4d52-886f-d63599127c67", { first_name: "Laurel", last_name: "Miller Stone", title: "Director, Campus Recruiting", linkedin_url: "https://www.linkedin.com/in/laurel-miller-stone-64a412a" });
await U("d15086dd-2b86-4d84-97be-98e436318aae", { first_name: "Michael", last_name: "Trihy", company: "Wellington Management", title: "Head of Portfolio Management, Venture Growth", linkedin_url: "https://linkedin.com/in/michael-trihy-cfa-caia-013b6220" });
await U("f1aa90f8-98d8-4586-b965-73ddda451cb9", { linkedin_url: "https://linkedin.com/in/rachelfreyaccenture" });
await U("ef9df5b7-36fa-441f-a7c5-b7c14f109cd2", { company: "Intuitive Intel", title: "Co-Founder", linkedin_url: "https://linkedin.com/in/renner-skidmore" });
await U("8e701dfe-a9aa-4505-9188-2413b941d9d1", { last_name: "Kracklauer", title: "Managing Director, CFO Services", linkedin_url: "https://www.linkedin.com/in/sean-kracklauer" });
await U("9275e1cb-07c6-4106-bf03-36b9c78940ac", { linkedin_url: "https://www.linkedin.com/in/shahmir-masood-7204bb1b9" });
await U("ca6126df-9a1d-4358-8955-533caee370c0", { last_name: "Lyssy", company: "Cognition", title: "GTM", linkedin_url: "https://www.linkedin.com/in/sophialyssy" });
await U("7432dfea-3911-42ae-8e73-820e47d3151c", { last_name: "Feldkamp", title: "M&A Advisory Consultant", linkedin_url: "https://www.linkedin.com/in/thomas-feldkamp1" });
await U("bb0913cb-5e17-4c8e-bd89-902535d990f0", { company: "Harrison Street Private Wealth", title: "Head of Real Estate", linkedin_url: "https://www.linkedin.com/in/david-truex-cfa-1b01b013" });
await U("00a32adf-886b-4ca9-a7a6-6ad0c3e2caa7", { last_name: "Puvvada", company: "Netlify", title: "Head of Community", linkedin_url: "https://linkedin.com/in/karthikpuvvada" });

for (const id of ["01ec97d0-f82b-4cc9-baae-8120857a1cef", "0525b20b-0aeb-411b-9ddd-77244938f693"]) {
  const { error } = await s.from("contacts").delete().eq("id", id).eq("owner_id", oid);
  console.log("delete", id, error?.message || "ok");
}

const { data: laneyMtgs } = await s.from("contact_meetings").select("*").eq("contact_id", "53897987-fe78-4c58-8192-1bbf2c34d483");
for (const m of laneyMtgs || []) {
  const { id, created_at, ...cols } = m;
  const { error } = await s.from("contact_meetings").insert({ ...cols, contact_id: "938cdc2c-36d9-462f-b0bd-3ac918cb9746" });
  console.log("move meeting", m.title, error?.message || "ok");
}
const { error: delErr } = await s.from("contacts").delete().eq("id", "53897987-fe78-4c58-8192-1bbf2c34d483");
console.log("delete Laney", delErr?.message || "ok");
console.log("ALL DONE");
