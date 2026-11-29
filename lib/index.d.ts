export interface CoverageRange {
  start: number;
  end: number;
}

export interface CoverageEntry {
  url: string;
  text?: string;
  ranges?: CoverageRange[];
}

export type OutputFolder = "css" | "js" | "mixed";

export interface ExtractedFile {
  url: string;
  folder: OutputFolder;
  fileName: string;
  /** Path relative to the output folder, e.g. "css/sample.css" */
  path: string;
  code: string;
}

/** Extract used code and write it to `outDir`. Returns absolute paths of written files. */
export function extract(input: string | CoverageEntry[], outDir?: string): string[];
/** Extract used code in memory, without writing to disk. */
export function extractCoverage(coverage: CoverageEntry[]): ExtractedFile[];
export function extractUsedCode(item: CoverageEntry, breakLine?: string): string;
export function classify(url: string): { folder: OutputFolder; fileName: string; breakLine: string };
export function readCoverage(inputPath: string): CoverageEntry[];
