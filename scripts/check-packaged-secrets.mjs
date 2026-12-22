#!/usr/bin/env node
// Fails if the desktop build could ship a Supabase service-role key.
//
// The service-role key bypasses every RLS policy, so anyone who unzips the app
// would own every user's rows. The desktop shell must only ever hold the anon
// key plus the signed-in user's token.
//
// Checks, in order:
//   1. package.json `build` (electron-builder) never packages a .env file.
//   2. Our own packaged files (dist/, dist-electron/, public/, and anything
//      under release/ outside app.asar) never mention service_role,
//      SUPABASE_SERVICE_ROLE_KEY, an sb_secret_ key, or a JWT whose role is
//      service_role.
//   3. If the real key is in the environment or .env.local, its value appears
//      nowhere under those folders or release/ (app.asar included: asar is
//      uncompressed, so a byte search finds it). The value is never printed.
//
// Third-party code under node_modules is not scanned for the words in (2):
// @supabase/auth-js documents "service_role" in its admin API, which is text,
// not a key. Check (3) still covers it inside app.asar.
//
// Usage: node scripts/check-packaged-secrets.mjs [dir ...]

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKIP_DIRS = new Set(["node_modules", ".git"]);
const MAX_BYTES = 200 * 1024 * 1024;

/** Returns the reasons a piece of text looks like it carries a service-role secret. */
export function findSecretMarkers(text) {
  const hits = [];
  if (/SUPABASE_SERVICE_ROLE_KEY/.test(text)) hits.push("SUPABASE_SERVICE_ROLE_KEY");
  if (/service_role/.test(text)) hits.push("service_role");
  if (/sb_secret_[A-Za-z0-9_-]{10,}/.test(text)) hits.push("sb_secret_ key");
  for (const m of text.matchAll(/eyJ[A-Za-z0-9_-]{5,}\.(eyJ[A-Za-z0-9_-]{5,})\.[A-Za-z0-9_-]+/g)) {
    try {
      const payload = JSON.parse(Buffer.from(m[1], "base64url").toString("utf8"));
      if (payload && payload.role === "service_role") hits.push("service_role JWT");
    } catch {
      // not a JWT we can read; ignore
    }
  }
  return hits;
}

/** Returns problems with electron-builder's config that would package an env file. */
export function checkBuildConfig(pkg) {
  const problems = [];
  const build = pkg.build ?? {};
  const entries = [...[].concat(build.extraResources ?? []), ...[].concat(build.extraFiles ?? []), ...[].concat(build.files ?? [])];
  for (const e of entries) {
    const from = typeof e === "string" ? e : e?.from;
    if (typeof from === "string" && /(^|\/)\.env/.test(from)) {
      problems.push(`package.json build packages "${from}"`);
    }
  }
  return problems;
}

function* walk(dir, { skipAsar }) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name) || (skipAsar && e.name.endsWith(".asar.unpacked"))) continue;
      yield* walk(p, { skipAsar });
    } else if (e.isFile()) {
      if (skipAsar && e.name.endsWith(".asar")) continue;
      yield p;
    }
  }
}

function readSecretValue(root) {
  const fromEnv = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (fromEnv && fromEnv.length > 20) return fromEnv;
  try {
    const raw = fs.readFileSync(path.join(root, ".env.local"), "utf8");
    const m = raw.match(/^\s*SUPABASE_SERVICE_ROLE_KEY\s*=\s*["']?([^"'\s]+)/m);
    if (m && m[1].length > 20) return m[1];
  } catch {
    // no .env.local
  }
  return null;
}

export function scan(root, dirs, { required = [] } = {}) {
  const problems = [];
  for (const d of required) {
    if (!fs.existsSync(path.resolve(root, d))) problems.push(`${d} is missing: build first`);
  }
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  problems.push(...checkBuildConfig(pkg));

  const secret = readSecretValue(root);
  const secretBuf = secret ? Buffer.from(secret) : null;

  let files = 0;
  for (const d of dirs) {
    const abs = path.resolve(root, d);
    // Words check: our own files only (asar holds third-party docs).
    for (const f of walk(abs, { skipAsar: true })) {
      const stat = fs.statSync(f);
      if (stat.size > MAX_BYTES) continue;
      files++;
      const hits = findSecretMarkers(fs.readFileSync(f, "latin1"));
      for (const h of hits) problems.push(`${path.relative(root, f)}: ${h}`);
    }
    // Value check: everything, asar included.
    if (secretBuf) {
      for (const f of walk(abs, { skipAsar: false })) {
        const stat = fs.statSync(f);
        if (stat.size > MAX_BYTES) continue;
        if (fs.readFileSync(f).includes(secretBuf)) {
          problems.push(`${path.relative(root, f)}: contains the real service-role key value`);
        }
      }
    }
  }
  return { problems, files, checkedValue: Boolean(secretBuf) };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const args = process.argv.slice(2);
  const dirs = args.length ? args : ["dist", "dist-electron", "public", "release"];
  // With no arguments, dist and dist-electron must exist: scanning nothing is not a pass.
  const required = args.length ? [] : ["dist", "dist-electron"];
  const { problems, files, checkedValue } = scan(root, dirs, { required });
  if (problems.length) {
    console.error("✗ check-packaged-secrets: the desktop build could ship a service-role secret:");
    for (const p of problems) console.error("  - " + p);
    process.exit(1);
  }
  console.log(
    `✓ check-packaged-secrets: ${files} files clean in ${dirs.join(", ")}` +
      (checkedValue ? " (real key value checked too)" : ""),
  );
}
