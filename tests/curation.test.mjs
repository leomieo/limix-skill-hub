import { readFile, readdir } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";

const root = new URL("../", import.meta.url);
const json = async name => JSON.parse(await readFile(new URL(name, root), "utf8"));
test("retired skills do not reappear in the active catalog or source directories", async () => {
  const retired = new Set((await json("discovery/retired-skills.json")).ids);
  const catalog = await json("registry/catalog.json");
  const checksums = await json("registry/checksums.json");
  for (const entry of catalog.skills) assert.ok(!retired.has(entry.id), entry.id);
  for (const id of Object.keys(checksums)) assert.ok(!retired.has(id), id);
  for (const area of ["skills", "quarantine"]) {
    const names = await readdir(new URL(area + "/", root)).catch(e => {
      if (e.code === "ENOENT") return []; throw e;
    });
    for (const name of names) assert.ok(!retired.has(name), name);
  }
});
