import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error -- plain .mjs script, no type declarations
import { checkBuildConfig, findSecretMarkers, scan } from "./check-packaged-secrets.mjs";

const root = path.resolve(__dirname, "..");
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
const jwt = (role: string) => `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ iss: "supabase", role })}.c2lnbmF0dXJlX2hlcmU`;

describe("check-packaged-secrets", () => {
  it("flags the env var name, the role word, sb_secret keys and service-role JWTs", () => {
    expect(findSecretMarkers("process.env.SUPABASE_SERVICE_ROLE_KEY")).toContain("SUPABASE_SERVICE_ROLE_KEY");
    expect(findSecretMarkers('{"role":"service_role"}')).toContain("service_role");
    expect(findSecretMarkers("key=sb_" + "secret_" + "x".repeat(16))).toContain("sb_secret_ key");
    expect(findSecretMarkers(`const k="${jwt("service_role")}"`)).toContain("service_role JWT");
  });

  it("passes the anon key and ordinary code", () => {
    expect(findSecretMarkers(`const k="${jwt("anon")}"; createClient(url, k)`)).toEqual([]);
  });

  it("rejects an electron-builder config that packages .env.local", () => {
    expect(checkBuildConfig({ build: { extraResources: [{ from: ".env.local", to: ".env.local" }] } })).toHaveLength(1);
    expect(checkBuildConfig({ build: { files: ["dist/**/*", ".env"] } })).toHaveLength(1);
  });

  it("the real package.json packages no env file", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
    expect(checkBuildConfig(pkg)).toEqual([]);
  });

  it("the desktop main process never reads the service-role key", () => {
    const src = fs.readFileSync(path.join(root, "electron/main.ts"), "utf8");
    expect(findSecretMarkers(src)).toEqual([]);
  });

  it("scan finds a secret planted in a packaged folder", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "coffee-scan-"));
    fs.writeFileSync(path.join(tmp, "package.json"), JSON.stringify({ build: {} }));
    fs.mkdirSync(path.join(tmp, "dist-electron"));
    fs.writeFileSync(path.join(tmp, "dist-electron", "main.js"), "const k = process.env.SUPABASE_SERVICE_ROLE_KEY;");
    expect(scan(tmp, ["dist-electron"]).problems).toEqual(["dist-electron/main.js: SUPABASE_SERVICE_ROLE_KEY"]);
    fs.writeFileSync(path.join(tmp, "dist-electron", "main.js"), "const k = process.env.VITE_SUPABASE_ANON_KEY;");
    expect(scan(tmp, ["dist-electron"]).problems).toEqual([]);
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it("scan fails when a required build folder is missing instead of passing on nothing", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "coffee-scan-"));
    fs.writeFileSync(path.join(tmp, "package.json"), JSON.stringify({ build: {} }));
    expect(scan(tmp, ["dist", "release"], { required: ["dist"] }).problems).toEqual(["dist is missing: build first"]);
    fs.mkdirSync(path.join(tmp, "dist"));
    expect(scan(tmp, ["dist", "release"], { required: ["dist"] }).problems).toEqual([]);
    fs.rmSync(tmp, { recursive: true, force: true });
  });
});
