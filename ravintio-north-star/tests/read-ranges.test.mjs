// req-001-read-ranges: the boot template tells the agent to read a range, not a whole file (ADR-0059).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PACK } from "./helpers.mjs";

const boot = readFileSync(join(PACK, "templates/standard-boot.md"), "utf8");

test("req-001-read-ranges: the boot template holds the read-range rule", () => {
  const line = boot.split("\n").find((l) => l.includes("**Read ranges:**"));
  assert.ok(line, "no Read ranges rule in the boot template");
  assert.match(line, /`grep -n`/);
  assert.match(line, /`sed/);
});
