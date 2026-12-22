import { describe, expect, it } from "vitest";
import { makeTokenSource } from "../electron/session";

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
