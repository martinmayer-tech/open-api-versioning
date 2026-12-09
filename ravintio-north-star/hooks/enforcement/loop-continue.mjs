#!/usr/bin/env node
/**
 * Stop hook: loop continue (feature 0000071, REQ-001).
 *
 * Blocks the end of a turn while plan/north-star.md is active and the
 * roadmap holds a planned or active row. The block sends the agent back
 * to work on that row in the same turn.
 *
 * A reply whose first non-empty line starts with a status prefix and then
 * Blocked: or Question: lets the stop through. So does stop_hook_active,
 * plan/current/pause.md, and plan/current/park.md. Every path exits 0.
 *
 * Receives: JSON on stdin (Claude Code Stop payload).
 * Outputs: JSON { decision: "block", reason } on stdout when it blocks.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { readStdin } from "./read-stdin.mjs";

const OPEN_STATUSES = ["planned", "active"];

// Matches a status line that opens with Blocked: or Question:.
const STOP_LINE = /^(?:\d{2}:\d{2} )?(?:P[0-4] [A-Za-z]+|Supervise): (?:Blocked|Question):/;

// Reads CRLF and LF files alike.
function normaliseLines(text) {
  return text.replace(/\r\n/g, "\n");
}

// Returns the status value from the front matter, or null.
function northStarStatus(text) {
  const front = /^---\n([\s\S]*?)\n---/.exec(text);
  if (!front) return null;
  const line = /^status:[ \t]*(.*)$/m.exec(front[1]);
  if (!line) return null;
  const raw = line[1].trim();
  const quoted = /^(["'])(.*?)\1/.exec(raw);
  if (quoted) return quoted[2].trim();
  return raw.replace(/\s+#.*$/, "").trim();
}

// Returns the first roadmap row with an open status, or null.
function firstOpenRow(text) {
  for (const line of text.split("\n")) {
    if (!line.trim().startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    const status = cells[4] ?? "";
    if (OPEN_STATUSES.includes(status)) return { id: cells[1], status };
  }
  return null;
}

function textOf(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .filter((b) => b && b.type === "text" && typeof b.text === "string")
    .map((b) => b.text)
    .join("\n");
}

// Returns true when a user entry opens a new prompt: a plain string or a text block.
function isUserPrompt(content) {
  if (typeof content === "string") return true;
  return Array.isArray(content) && content.some((b) => b && b.type === "text" && typeof b.text === "string");
}

// Returns the text of the newest assistant message, or "" when it holds no text.
// The scan also stops at a user prompt, so an older turn never answers for this one.
function transcriptReply(path) {
  if (typeof path !== "string" || !existsSync(path)) return "";
  const lines = readFileSync(path, "utf-8").split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    let entry;
    try {
      entry = JSON.parse(lines[i]);
    } catch {
      continue;
    }
    const message = entry?.message ?? entry;
    const role = message?.role ?? entry?.type;
    if (role === "assistant") {
      const text = textOf(message?.content);
      return text.trim() ? text : "";
    }
    if (role === "user" && isUserPrompt(message?.content)) return "";
  }
  return "";
}

try {
  const input = JSON.parse(await readStdin());
  const cwd = input?.cwd ?? process.cwd();

  if (input?.stop_hook_active === true) process.exit(0);
  if (existsSync(join(cwd, "plan/current/pause.md"))) process.exit(0);
  if (existsSync(join(cwd, "plan/current/park.md"))) process.exit(0);

  const northPath = join(cwd, "plan/north-star.md");
  if (!existsSync(northPath)) process.exit(0);
  if (northStarStatus(normaliseLines(readFileSync(northPath, "utf-8"))) !== "active") process.exit(0);

  const roadmapPath = join(cwd, "plan/roadmap.md");
  if (!existsSync(roadmapPath)) process.exit(0);
  const row = firstOpenRow(normaliseLines(readFileSync(roadmapPath, "utf-8")));
  if (row === null) process.exit(0);

  const given = input?.last_assistant_message;
  const reply = typeof given === "string" && given.trim() ? given : transcriptReply(input?.transcript_path);
  const firstLine = (reply.split("\n").find((l) => l.trim() !== "") ?? "").trim();
  if (STOP_LINE.test(firstLine)) process.exit(0);

  const reason =
    `[RAVINTIO] Loop continue: plan/north-star.md is active and roadmap row ${row.id} is ${row.status}. ` +
    "Go on with it in this turn. To stop, end with a Blocked: or Question: line.";
  process.stdout.write(JSON.stringify({ decision: "block", reason }));
  process.exit(0);
} catch {
  // Stop must never block a turn for a hook fault. Silent fallback.
  process.exit(0);
}
