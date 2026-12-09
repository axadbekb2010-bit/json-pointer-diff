import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { run } from "./index.mjs";
test("behavior 1", async () =>
  assert.deepEqual(
    await run({ before: { a: 1, "x/y": 2 }, after: { a: 3, z: 0 } }),
    [
      { op: "replace", path: "/a", before: 1, value: 3 },
      { op: "remove", path: "/x~1y", before: 2 },
      { op: "add", path: "/z", value: 0 },
    ],
  ));
test("behavior 2", async () =>
  assert.deepEqual(await run({ before: [1, 2], after: [1] }), [
    { op: "remove", path: "/1", before: 2 },
  ]));
test("behavior 3", async () =>
  assert.deepEqual(
    await run({ before: { a: 1, b: 2 }, after: { b: 2, a: 1 } }),
    [],
  ));
test("invalid input 1", async () => assert.rejects(async () => run({})));
test("CLI uses stdin and returns JSON", () => {
  const r = spawnSync(process.execPath, ["cli.mjs"], {
    input: '{"before":{"a":1,"x/y":2},"after":{"a":3,"z":0}}',
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), [
    { op: "replace", path: "/a", before: 1, value: 3 },
    { op: "remove", path: "/x~1y", before: 2 },
    { op: "add", path: "/z", value: 0 },
  ]);
});
test("CLI rejects malformed JSON", () => {
  const r = spawnSync(process.execPath, ["cli.mjs"], {
    input: "{",
    encoding: "utf8",
  });
  assert.equal(r.status, 1);
  assert.ok(r.stderr.length > 0);
});

test("library preserves the caller input", async () => {
  const input = JSON.parse('{"before":{"a":1,"x/y":2},"after":{"a":3,"z":0}}');
  const copy = structuredClone(input);
  await run(input);
  assert.deepEqual(input, copy);
});
test("CLI accepts a JSON file path", () => {
  const r = spawnSync(process.execPath, ["cli.mjs", "example.json"], {
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotThrow(() => JSON.parse(r.stdout));
});
test("CLI reports unreadable input files", () => {
  const r = spawnSync(
    process.execPath,
    ["cli.mjs", "__missing_input_file__.json"],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 1);
  assert.equal(r.stdout, "");
  assert.ok(r.stderr.length > 0);
});

test("escapes tilde and slash in pointer segments", () =>
  assert.deepEqual(run({ before: { "~/": 1 }, after: { "~/": 2 } }), [
    { op: "replace", path: "/~0~1", before: 1, value: 2 },
  ]));
