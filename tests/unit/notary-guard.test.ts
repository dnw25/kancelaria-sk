import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const run = (dir: string) =>
  spawnSync("bash", ["scripts/notary-guard.sh", dir], { encoding: "utf8" }).status;

describe("notary guard", () => {
  it("fails on a forbidden word", () => {
    expect(run("tests/fixtures/notary-dirty")).toBe(1);
  });
  it("passes on clean text", () => {
    expect(run("tests/fixtures/notary-clean")).toBe(0);
  });
});
