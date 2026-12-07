#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { locateQuote, locateAllQuotes } from "./index.js";

const USAGE =
  "Usage: quote-locator [--all] [--min-score <n>] [--case-sensitive] <source.txt|-> <quote.txt>";

// Exit codes are set via process.exitCode and main() returns normally, so Node
// drains stdout before exiting. Calling process.exit() truncates piped output.
function fail(message: string): number {
  console.error(message);
  return 2;
}

function main(): number {
  const args = process.argv.slice(2);

  // Help is checked before any argument validation so it never counts as a usage error.
  if (args.some((arg) => arg === "--help" || arg === "-h")) {
    console.log(USAGE);
    return 0;
  }

  let values: {
    all?: boolean;
    "min-score"?: string;
    "case-sensitive"?: boolean;
  };
  let positionals: string[];

  try {
    ({ values, positionals } = parseArgs({
      args,
      allowPositionals: true,
      options: {
        all: { type: "boolean" },
        "min-score": { type: "string" },
        "case-sensitive": { type: "boolean" },
      },
    }));
  } catch {
    return fail(USAGE);
  }

  const [sourcePath, quotePath] = positionals;

  if (!sourcePath || !quotePath) {
    return fail(USAGE);
  }

  const options: { minScore?: number; caseSensitive?: boolean } = {};

  if (values["min-score"] !== undefined) {
    const raw = values["min-score"].trim();
    const minScore = Number(raw);
    if (raw === "" || !Number.isFinite(minScore)) {
      return fail(`Invalid --min-score value: ${values["min-score"]}`);
    }
    options.minScore = minScore;
  }

  if (values["case-sensitive"]) {
    options.caseSensitive = true;
  }

  try {
    const sourceText =
      sourcePath === "-" ? readFileSync(0, "utf8") : readFileSync(sourcePath, "utf8");
    const quote = readFileSync(quotePath, "utf8");

    if (values.all) {
      const results = locateAllQuotes(sourceText, quote, options);
      console.log(JSON.stringify(results, null, 2));
      return results.length > 0 ? 0 : 1;
    }

    const result = locateQuote(sourceText, quote, options);
    console.log(JSON.stringify(result, null, 2));
    return result.found ? 0 : 1;
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error));
  }
}

process.exitCode = main();
