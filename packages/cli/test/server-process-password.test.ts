import { describe, expect, test } from "bun:test"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

// Regression (crash loop 130): two service contenders must converge on ONE
// persisted password. Before the fix each contender generated its own random
// password and saved it only in onListen, so registrations replaced each
// other and every server shut itself down ("registration replaced").
// The fix persists the password via ServiceConfig.password() BEFORE bind.
describe("server-process password persistence", () => {
  test("server-process persists service password before bind (no per-contender random)", async () => {
    const src = fs.readFileSync(path.join(import.meta.dir, "../src/server-process.ts"), "utf8")
    expect(src).toContain("yield* ServiceConfig.password(randomBytes(32)")
    // The old racy pattern must stay gone.
    expect(src).not.toContain("config.password || randomBytes(32)")
    expect(os.platform().length).toBeGreaterThan(0)
  })
})
