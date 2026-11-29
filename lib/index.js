"use strict";

const { mkdirSync, readFileSync, writeFileSync } = require("fs");
const path = require("path");

/**
 * Resolve the output file name and sub-folder for a coverage entry URL.
 * The root HTML document, if not named on the URL, becomes "root".
 * @param {string} url
 * @returns {{ folder: "css" | "js" | "mixed", fileName: string, breakLine: string }}
 */
function classify(url) {
  let fileName = String(url).split("/").pop().split("?")[0].split("#")[0];
  if (!fileName) fileName = "root";

  if (/\.css$/.test(fileName)) return { folder: "css", fileName, breakLine: "\n" };
  // No break lines for JS, as they can mess minified files even more
  if (/\.js$/.test(fileName)) return { folder: "js", fileName, breakLine: "" };
  // Default: "mixed" content, mainly <script> and <style> tags defined on HTML files
  return { folder: "mixed", fileName: fileName + ".mixed", breakLine: "\n" };
}

/**
 * Extract the used parts of the code of a single coverage entry.
 * @param {{ text?: string, ranges?: { start: number, end: number }[] }} item
 * @param {string} [breakLine="\n"]
 * @returns {string}
 */
function extractUsedCode(item, breakLine = "\n") {
  if (!item || !item.text || !Array.isArray(item.ranges)) return "";
  return item.ranges
    .map((range) => item.text.substring(range.start, range.end) + breakLine)
    .join("");
}

/**
 * Extract used code from coverage data in memory, without touching the disk.
 * @param {Array<{ url: string, text?: string, ranges?: { start: number, end: number }[] }>} coverage
 * @returns {{ url: string, folder: string, fileName: string, path: string, code: string }[]}
 */
function extractCoverage(coverage) {
  if (!Array.isArray(coverage)) {
    throw new TypeError("Coverage data must be an array of coverage entries");
  }
  const results = [];
  for (const item of coverage) {
    if (!item || !item.text) continue;
    const { folder, fileName, breakLine } = classify(item.url);
    const code = extractUsedCode(item, breakLine);
    if (code.length > 0) {
      results.push({ url: item.url, folder, fileName, path: `${folder}/${fileName}`, code });
    }
  }
  return results;
}

/**
 * Load a coverage JSON file from disk.
 * @param {string} inputPath
 * @returns {Array}
 */
function readCoverage(inputPath) {
  let raw;
  try {
    raw = readFileSync(inputPath, "utf8");
  } catch (error) {
    throw new Error("Not able to load JSON file: " + inputPath);
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error("Not able to parse JSON file: " + inputPath);
  }
}

/**
 * Extract used code and write it to `outDir` under css/, js/ and mixed/ folders.
 * @param {string | Array} input Coverage JSON file path, or the parsed coverage array
 * @param {string} [outDir="output"] Output folder (resolved from the current working directory)
 * @returns {string[]} Absolute paths of the written files
 */
function extract(input, outDir = "output") {
  const coverage = typeof input === "string" ? readCoverage(input) : input;
  const results = extractCoverage(coverage);
  const outPath = path.resolve(outDir);

  for (const folder of ["css", "js", "mixed"]) {
    mkdirSync(path.join(outPath, folder), { recursive: true });
  }

  return results.map((result) => {
    const filePath = path.join(outPath, result.folder, result.fileName);
    writeFileSync(filePath, result.code);
    return filePath;
  });
}

module.exports = { extract, extractCoverage, extractUsedCode, classify, readCoverage };
