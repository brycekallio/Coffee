import { describe, expect, it } from "vitest";
import { makeTokenSource, singleFlight } from "../electron/session";

describe("desktop token source", () => {
  it("asks the page for a fresh token on every request", async () => {
    let n = 0;
    const src = makeTokenSource(async () => `tok-${++n}`);
    expect(await src.get()).toBe("tok-1");
    expect(await src.get()).toBe("tok-2");
  });

  it("forgets the token once the page reports no session (signed out)", async () => {
    let signedIn = true;
    const src = makeTokenSource(async () => (signedIn ? "tok" : null));
    expect(await src.get()).toBe("tok");
    signedIn = false;
    expect(await src.get()).toBeNull();
  });

  it("an explicit clear wins until the page hands over a new token", async () => {
    const src = makeTokenSource(async () => { throw new Error("page reloading"); });
    src.set("tok");
    expect(await src.get()).toBe("tok");
    src.set("");
    expect(await src.get()).toBeNull();
  });
});

describe("desktop token source: sign-out race", () => {
  it("a lookup still in flight when sign-out clears the token cannot bring it back", async () => {
    let release!: (t: string) => void;
    const src = makeTokenSource(() => new Promise((r) => { release = r; }));
    const pending = src.get();
    src.set(""); // user signs out while the page is still answering
    release("old-token");
    expect(await pending).toBeNull();
    // and the stale answer was not stored either
    const src2Ask = src.get();
    release("");
    expect(await src2Ask).toBeNull();
  });
});

describe("singleFlight", () => {
  it("never runs two queue checks at once; a call during a run joins it", async () => {
    let running = 0, maxRunning = 0, runs = 0;
    let release!: () => void;
    const run = singleFlight(async () => {
      runs++; running++; maxRunning = Math.max(maxRunning, running);
      await new Promise<void>((r) => { release = r; });
      running--;
    });
    const a = run();
    const b = run(); // 60s timer and trigger-check overlap
    release();
    await Promise.all([a, b]);
    expect(maxRunning).toBe(1);
    expect(runs).toBe(1);
    const c = run(); // after it finishes, the next call runs again
    release();
    await c;
    expect(runs).toBe(2);
  });

  it("a failed run does not block the next one", async () => {
    let n = 0;
    const run = singleFlight(async () => { if (++n === 1) throw new Error("boom"); });
    await expect(run()).rejects.toThrow("boom");
    await run();
    expect(n).toBe(2);
  });
});
