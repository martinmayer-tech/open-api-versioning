---
title: "Feature Brief - Metrics tool code improvement"
summary: "Resolve each finding of backlog entry 0000051 and refresh the evidence that rows 24 to 30 left stale."
status: "approved"
version: "0.31.0"
---
# Feature Brief - Metrics tool code improvement

**Feature ID:** 0000043-metrics-tool-improvement

## Business Goal

The review found that one character in `evidence.json` can change the ranking with no error, and that the tool follows symlinks outside the repo. Rows 24 to 30 also added guards and moved wiring lines that `evidence.json` does not cite yet. This row closes all 12 findings of entry 0000051 under ADR-0038, test-first. It then refreshes the evidence, so the comparison and its recommendation rest on current code.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Safe measurement | As a maintainer, I trust that a malformed manifest or a symlink fails loudly instead of changing the numbers | must-have | 1 |
| Clear CLI | As a maintainer, I get a one-line error for a bad flag and a read-only `--check` | must-have | 1 |
| Current evidence | As a reader, I see the comparison measure current code and every guard that exists | must-have | 1 |
| Hygiene | As a maintainer, I rely on an exact Node pin, `main`-only CI, and tests for each edge case | should-have | 1 |

## Pulled-in backlog entry 0000051

| Finding | Severity | Decision |
|---------|----------|----------|
| VSM-01 trailing slash breaks the folder rules | medium | Fix: normalise each cited path once |
| VSM-02 symlinks and paths outside the root | medium | Fix: skip every symlink and reject a cited path outside the root |
| VSM-03 bad flag gives a stack trace | medium | Fix: a one-line message and a usage line |
| VSM-04 comment filter miscounts some code | low | Fix: `#![`, a dereference, and `--` count as code |
| VSM-05 no manifest validation | low | Fix: a validator that names the entry and the field |
| VSM-06 dangling symlink aborts the run | low | Fix: the symlink rule, and errors name the entry |
| VSM-07 `--check --write` writes | low | Fix: the combination fails |
| VSM-08 CRLF document fails | low | Fix: the markers match either line ending |
| VSM-09 symlinked CLI passes in silence | low | Fix: compare real paths |
| VSM-10 loose Node pin | low | Fix: Node 24 exactly, and `main` only |
| VSM-11 edge cases untested | info | Fix: one test for each fix |
| VSM-12 wall-clock assertion | info | Fix: a separate timing test with headroom |

The follow-ups from rows 24 to 30 re-cite the wiring ranges and point each guard at its test.

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| version-separation-metrics | cli | existing | Measures each prototype and writes the comparison block |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `evidence.json` | version-separation-metrics | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| version-separation-metrics | prototype source files | file read | `docs/interface-contract.md` |

## Stack

| Concern | Decision |
|---------|----------|
| Language | JavaScript (ES modules) |
| Runtime | Node 24 in CI |
| Framework | none |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | `node:test` with built-in coverage |
| IaC | none |
| Cloud | none |
| Compute | local and CI |

## Scenario Paths

1. Happy path: `cli.mjs --check` exits 0 on a current document.
2. First-run path: `cli.mjs --write` regenerates the block from the refreshed evidence.
3. Error path: a bad flag, a malformed manifest, or a path outside the root exits 1 with a one-line message.
4. Cross-session continuity: no state. Each fix commits with its test.
