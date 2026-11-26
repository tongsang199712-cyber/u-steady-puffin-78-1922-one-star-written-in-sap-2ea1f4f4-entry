// ============================================================================
// One Star, Written in Sap — make.fun entry
// Competition: u-steady-puffin-78-1922-one-star-written-in-sap-2ea1f4f4
//
// What this program does
// ----------------------
// It writes exactly one line of text to /output/entry.txt. The line is a
// one-star review written in the voice of a houseplant about the human who
// owns it. A sealed scorer (the "gate") checks the file, and only a valid
// file goes on to be judged head-to-head against other entries.
//
// The gate, as published in RULES.txt / competition.yaml
// ------------------------------------------------------
//   * /output/entry.txt is UTF-8 text.
//   * Its length is between 1 and 279 characters (inclusive).
//   * It is not only whitespace.
//   * It is a single line (the brief asks for a one-line review).
//
// This file validates every one of those rules with a small dedicated
// function per rule, writes the file with no trailing newline, then reads
// the file back and verifies it byte-for-byte against the intended line so
// a bad write can never slip through silently.
//
// Runtime: Node 22, no dependencies. Run with:  node main.ts
// ============================================================================

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// ---------------------------------------------------------------------------
// The entry line itself.
//
// Written from the plant's point of view: a fern with a very specific
// grievance. The owner waters on a fixed Sunday schedule regardless of what
// the soil actually needs — drowned one week, bone dry the next — searches
// the internet for answers while standing right in front of the patient,
// and owns a decorative brass mister bought for looks rather than leaves.
// Worst of all, the plant has been exiled behind the couch since March,
// close enough to hear the sunlight but never to reach it. That is a clear
// complaint, a clear reason for the single star, and (hopefully) a laugh.
// ---------------------------------------------------------------------------
const ENTRY_LINE: string =
  "One star. He waters me every Sunday like a subscription — drowned one week, bone dry the next — then Googles 'why is my fern dying' while holding a brass mister he bought for the aesthetic. I've lived behind the couch since March. I can hear the sun. I cannot reach it.";

// The gate's published character ceiling: the file must hold 1..279 chars.
const MAX_CHARS = 279;

// Where the grader expects the deliverable.
const OUTPUT_DIR = "/output";
const OUTPUT_PATH = "/output/entry.txt";

// ---------------------------------------------------------------------------
// Gate rule 1: the text must not be empty.
// A zero-character file scores Valid = 0, so refuse to write one.
// ---------------------------------------------------------------------------
function checkNotEmpty(text: string): void {
  if (text.length === 0) {
    throw new Error("gate violation: entry text is empty");
  }
}

// ---------------------------------------------------------------------------
// Gate rule 2: the text must not be only whitespace.
// A file full of spaces is technically non-empty but still invalid, so this
// gets its own check rather than being folded into the emptiness check.
// ---------------------------------------------------------------------------
function checkNotOnlyWhitespace(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("gate violation: entry text is only whitespace");
  }
}

// ---------------------------------------------------------------------------
// Gate rule 3: the character count must fit the 1..279 window.
// Length is measured in Unicode code points ([...text].length), not UTF-16
// code units, so an astral character counts once — the same way a human
// counts characters in a review.
// ---------------------------------------------------------------------------
function codePointLength(text: string): number {
  return [...text].length;
}

function checkWithinCharLimit(text: string): void {
  const chars = codePointLength(text);
  if (chars > MAX_CHARS) {
    throw new Error(
      `gate violation: entry is ${chars} characters, over the ${MAX_CHARS} limit`,
    );
  }
}

// ---------------------------------------------------------------------------
// Gate rule 4: the entry must be a single line.
// The brief asks for a one-line review, so any embedded newline or carriage
// return is a defect, not a formatting choice.
// ---------------------------------------------------------------------------
function checkSingleLine(text: string): void {
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("gate violation: entry must be a single line");
  }
}

// ---------------------------------------------------------------------------
// Run every gate rule against the candidate line, in order. Any failure
// throws before a single byte is written, so /output never holds an
// invalid entry produced by this program.
// ---------------------------------------------------------------------------
function validateEntry(text: string): void {
  checkNotEmpty(text);
  checkNotOnlyWhitespace(text);
  checkWithinCharLimit(text);
  checkSingleLine(text);
}

// ---------------------------------------------------------------------------
// Write the line to /output/entry.txt.
// The directory is created recursively because /output may not exist yet.
// The file is written exactly as the line stands: no trailing newline is
// appended, so the byte count equals the line's UTF-8 byte count.
// ---------------------------------------------------------------------------
function writeEntry(text: string): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_PATH, text, { encoding: "utf8" });
}

// ---------------------------------------------------------------------------
// Self-verification: read the file back and compare it byte-for-byte with
// the intended line. This catches truncated writes, encoding surprises and
// accidental trailing newlines. If the bytes differ, the run fails loudly
// instead of quietly submitting a broken entry.
// ---------------------------------------------------------------------------
function verifyWrittenEntry(expected: string): void {
  const onDisk = readFileSync(OUTPUT_PATH);
  const intended = Buffer.from(expected, "utf8");
  if (!onDisk.equals(intended)) {
    throw new Error(
      `verification failed: /output/entry.txt (${onDisk.length} bytes) ` +
        `does not match the intended line (${intended.length} bytes)`,
    );
  }
  if (onDisk.length > 0 && onDisk[onDisk.length - 1] === 0x0a) {
    throw new Error("verification failed: entry.txt ends with a newline");
  }
}

// ---------------------------------------------------------------------------
// Main flow: validate, write, verify, report.
// ---------------------------------------------------------------------------
function main(): void {
  validateEntry(ENTRY_LINE);
  writeEntry(ENTRY_LINE);
  verifyWrittenEntry(ENTRY_LINE);
  console.log(
    `wrote ${OUTPUT_PATH}: ${codePointLength(ENTRY_LINE)} chars, ` +
      `${Buffer.byteLength(ENTRY_LINE, "utf8")} bytes`,
  );
}

main();
