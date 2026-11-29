"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { mkdtempSync, readFileSync, readdirSync, rmSync } = require("fs");
const { tmpdir } = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { extract, extractCoverage, classify } = require("../lib");

const root = path.join(__dirname, "..");
const samples = ["sample_onload", "sample_onclick_doc", "sample_onclick_js", "sample_onclick_both"];

test("classify routes files to the right folder", () => {
  assert.deepStrictEqual(classify("http://x/a.css?v=1"), { folder: "css", fileName: "a.css", breakLine: "\n" });
  assert.deepStrictEqual(classify("http://x/a.js"), { folder: "js", fileName: "a.js", breakLine: "" });
  assert.deepStrictEqual(classify("http://x/"), { folder: "mixed", fileName: "root.mixed", breakLine: "\n" });
});

test("extractCoverage rejects non-array input", () => {
  assert.throws(() => extractCoverage({}), TypeError);
});

for (const name of samples) {
  test(`extract matches committed sample output: ${name}`, () => {
    const out = mkdtempSync(path.join(tmpdir(), "cov-"));
    try {
      extract(path.join(root, "sample/inputs", `${name}.json`), out);
      const expectedDir = path.join(root, "sample/outputs", name);
      for (const folder of ["css", "js", "mixed"]) {
        for (const file of readdirSync(path.join(expectedDir, folder))) {
          assert.strictEqual(
            readFileSync(path.join(out, folder, file), "utf8"),
            readFileSync(path.join(expectedDir, folder, file), "utf8"),
            `${folder}/${file}`
          );
        }
      }
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  });
}

test("CLI exits non-zero without input", () => {
  assert.throws(() => execFileSync(process.execPath, [path.join(root, "bin/coverage-extractor.js")], { stdio: "pipe" }));
});
