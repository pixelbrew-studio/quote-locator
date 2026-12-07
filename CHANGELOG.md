# Changelog

## 0.1.4

- Published to npm: `npm i quote-locator` now works, so the package no longer has to be installed from a GitHub tag.

## 0.1.3

- Fixed: when you pipe the command-line output into another tool (for example `quote-locator --all big.txt | jq`), you now get the full output. Previously large results were cut off after about 64 KB while the command still reported success.

## 0.1.2

- `--help` now exits with status 0, and the package version matches the release tag.
