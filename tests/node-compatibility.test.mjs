import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";

function satisfiesNodeMajor(range, major) {
  const match = range.match(/^>=([0-9]+) <([0-9]+)$/);
  assert.ok(match, `unexpected engines.node range: ${range}`);
  return major >= Number(match[1]) && major < Number(match[2]);
}

test("declared Node support matches the CI major-version matrix", async () => {
  const [packageJson, workflow] = await Promise.all([
    fs.readFile("package.json", "utf8").then(JSON.parse),
    fs.readFile(".github/workflows/ci.yml", "utf8")
  ]);

  assert.equal(packageJson.engines.node, ">=20 <26");
  assert.match(workflow, /node-version: \[20, 21, 22, 23, 24, 25\]/);
});

test("Node engine range accepts supported majors and rejects outside boundaries", async () => {
  const { engines } = JSON.parse(await fs.readFile("package.json", "utf8"));
  for (const major of [20, 21, 22, 23, 24, 25]) assert.equal(satisfiesNodeMajor(engines.node, major), true);
  for (const major of [19, 26]) assert.equal(satisfiesNodeMajor(engines.node, major), false);
});
