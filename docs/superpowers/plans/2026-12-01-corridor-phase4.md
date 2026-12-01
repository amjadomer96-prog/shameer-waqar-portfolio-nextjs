# The Corridor, Phase 4 (performance and finish) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Make the redesigned site fast and clean: cut first-load JavaScript and main-thread work on the home and case pages, clear the deferred minors from phases 1-3, and hand the owner a verified preview.

**Spec:** `docs/superpowers/specs/2026-12-01-corridor-redesign-design.md` §3 (performance), §7

## Global Constraints
- As before. Targets (spec §3) are PageSpeed on the deployed site: mobile ≥ 80, desktop ≥ 90 for `/` and a case study. This PC's Lighthouse runs 2-3× slow (benchmark ~500-700); record both, judge by the trend and the breakdown.

## Review Focus
1. First paint shows the h1 and the chrome with no layout shift on every page.
2. No three.js, GSAP or palette code in the initial JavaScript of any page.
3. No timer, tween, listener or GL context outlives its page.

---

### Task 1: Measure and cut
- [ ] Baseline: Lighthouse (mobile + desktop) on `/`, `/work/krave`, `/work/amariya`, `/work`, `/lab`; bundle check of the initial chunks per page.
- [ ] Cut what the breakdown shows, each with a before/after number: load the command palette (and its icon set) on first use; keep heavy client islands out of the first chunk; trim unused JS; anything else the breakdown names.
- [ ] Commit with numbers in the message.

### Task 2: Deferred minors (from the phase ledgers)
- [ ] Phase 1: clear the pending fly-to-case-study timer and kill camera/morph tweens on unmount; reset `--accent` when the corridor unmounts; clip the WorkIndex preview so a narrow desktop window can't scroll sideways; apply the stored view before paint where possible.
- [ ] Phase 2: drop unused chapter images; lazy-load every chapter image; reuse `presetPose` output arrays; remove the showcase's context-loss listener on unmount.
- [ ] Each with a check that fails first where a check is possible; commit.

### Task 3: Finish
- [ ] Full suites, every browser check script, screenshots of every page at 1440 and 390.
- [ ] Push; preview link; summary to the owner with numbers, rulings and anything left.
