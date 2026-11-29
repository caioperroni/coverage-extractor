#!/usr/bin/env node
"use strict";

const path = require("path");
const { extract } = require("../lib");
const { version } = require("../package.json");

const HELP = `Usage: coverage-extractor <input.json> [output-dir]

Extracts the used parts of JS and CSS code from a browser coverage JSON file.

Arguments:
  input.json   Coverage JSON file path (required)
  output-dir   Folder to write css/, js/ and mixed/ outputs (default: "output")

Options:
  -h, --help     Show this help
  -v, --version  Show version`;

function main(argv) {
  const args = argv.slice(2);

  if (args.includes("-h") || args.includes("--help")) {
    console.log(HELP);
    return 0;
  }
  if (args.includes("-v") || args.includes("--version")) {
    console.log(version);
    return 0;
  }
  if (!args[0]) {
    console.error("Error: Missing input coverage JSON file path\n");
    console.error(HELP);
    return 1;
  }

  try {
    const written = extract(args[0], args[1] || "output");
    for (const file of written) console.log(path.relative(process.cwd(), file));
    console.log(`\n♻ Extracted ${written.length} file(s)`);
    return 0;
  } catch (error) {
    console.error("Error: " + error.message);
    return 1;
  }
}

process.exitCode = main(process.argv);
