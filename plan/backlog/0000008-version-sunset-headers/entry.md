---
title: "Backlog Entry: 0000008 - Version sunset headers"
summary: "Add Deprecation and Sunset headers to a retiring API version."
status: "open"
priority: "low"
theme: "api-versioning"
---
# Backlog Entry: 0000008 - Version sunset headers

**Source feature:** 0000001-python-fastapi-versions

**Source phase:** P0

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-09

---

## Problem

The prototype gives a client no signal that a version is near retirement. The feature brief and `plan/current/scope.md` defer the `Deprecation` and `Sunset` response headers.

## Suggested Action

Let a version package declare a sunset date. The app then adds the `Deprecation` and `Sunset` headers to each response from that version.

## Why Deferred

Nothing depends on the headers. They need their own design decision on where a version declares its date.
