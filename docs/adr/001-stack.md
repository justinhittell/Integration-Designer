# ADR 001 — Stack Architecture: ORC Integration Studio

**Date:** 2026-07-31
**Status:** Accepted

## Decision 1: Runtime — React + TypeScript (Vite), not single-file vanilla JS

React + TypeScript wins because the application has 12+ node types, a context-sensitive side panel, a security overlay, a pattern library drawer, and a Markdown generator — all sharing mutable state. Vanilla JS at this feature count means hand-rolled reactivity and manual DOM diffing; experience with the `orc-toolkit.html` predecessor shows that approach folds under complexity. Vite's dev server and HMR keep iteration fast; `vite-plugin-singlefile` bundles the output back to a single portable `index.html` for presentations, recovering the file-sharing property of the prototype without paying the development-time cost.

## Decision 2: Canvas — React Flow (@xyflow/react v12), not raw SVG/Canvas

React Flow handles node rendering, edge (wire) routing, pan/zoom, multi-select, group drag, snap-to-grid, and port connection UX out of the box — every interaction this tool needs. Building those from raw SVG/Canvas would take weeks and produce a worse result. React Flow integrates naturally with React state and supports custom node types, so domain-specific node components (ATOM node, HCM Extract node, etc.) are plain React components.

## Decision 3: Persistence — localStorage, not a backend

localStorage satisfies the "offline, portable, no server" constraint from the PRD and is specified by the shared data model (§5.2). Autosave debounces at ~500 ms via Zustand middleware. A 4 MB usage warning with JSON export as the pressure valve guards against the ~5 MB browser cap.

## Decision 4: Packaging — vite-plugin-singlefile, not a hosted app

`vite-plugin-singlefile` inlines all JS/CSS into `index.html` at build time, producing a single portable file — drop it on a USB or email it for a presentation. The development workflow uses Vite's dev server; the distribution artifact is `dist/index.html`.
