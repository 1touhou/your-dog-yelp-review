import { readFileSync, writeFileSync } from "node:fs";

const line =
  "2 stars: he apologizes to the blue kitchen chair he bumps nightly, yet steps on my paw and blames my placement; still, his lap opens at 9 sharp and I hold a standing reservation.";

function fail(message: string): never {
  console.error(`entry validation failed: ${message}`);
  process.exit(1);
}

if (line.length < 1 || line.length > 199) {
  fail(`length ${line.length} is outside 1-199 characters`);
}
if (line.includes("\n") || line.includes("\r")) {
  fail("entry must be a single line");
}
if (/[\u0000-\u001f\u007f]/.test(line)) {
  fail("entry contains a control character");
}
if (line !== line.trim()) {
  fail("entry has leading or trailing whitespace");
}
for (const keyword of ["stars", "paw", "lap", "reservation"]) {
  if (!line.includes(keyword)) {
    fail(`entry is missing subject keyword: ${keyword}`);
  }
}
// The review must open with its Yelp rating so the verdict lands first,
// and stay plain ASCII so character count and byte count cannot diverge.
if (!/^[1-5] stars: /.test(line)) {
  fail("entry must open with a 1-5 star rating");
}
if (!/^[\x20-\x7e]+$/.test(line)) {
  fail("entry must be plain printable ASCII");
}
if (Buffer.byteLength(line, "utf8") !== line.length) {
  fail("entry byte length does not match its character length");
}

const outputPath = process.env.OUTPUT ?? "/output/entry.txt";
const expected = Buffer.from(line, "utf8");
writeFileSync(outputPath, expected);

const written = readFileSync(outputPath);
if (!written.equals(expected)) {
  fail("read-back bytes do not match the entry that was written");
}
