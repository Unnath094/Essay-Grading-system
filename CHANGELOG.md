# Changelog

All notable changes to this project are documented in this file.

## [1.0.0] - 2026-12-30

### Added
- Modular zero-build architecture (`css/styles.css`, `js/data.js`, `js/storage.js`, `js/grading.js`, `js/charts.js`, `js/app.js`).
- Animated ambient dark-mode glassmorphism theme with moving grid overlay and `prefers-reduced-motion` support.
- Heuristic **Simulation Mode** analyzing essay length, paragraph structure, academic cues, evidence markers, lexical diversity, and mechanical errors.
- Live Anthropic Messages API support (`claude-sonnet-4-20250514`) with `anthropic-dangerous-direct-browser-access` header and strict JSON score clamping.
- On-demand **Chart.js** comparison bar chart and 3× consistency radar chart with graceful offline fallback messaging.
- Comparison KPI summary cards (*Avg Human*, *Avg AI*, *Mean Abs Error*, *Strong Agreement %*).
- Custom essay composer with live word count preview and delete action.
- RFC-4180 CSV export and one-click reset for saved `localStorage` data.
- ARIA-accessible tab navigation with arrow/Home/End keyboard shortcuts and toast notifications.
- Zero-dependency Node.js verification script (`tests/verify.js`).
- Project documentation (`README.md`, `CONTRIBUTING.md`, `LICENSE`, `.gitignore`).

### Fixed
- Replaced non-standard `<section-title>` tags with semantic `<h2>` headings.
- Fixed batch "Re-grade all essays" button skipping previously graded essays.
- Fixed edited human scores being discarded when switching essays or comparing against AI scores.
- Replaced unsafe `innerHTML` feedback rendering with XSS-safe `textContent` DOM nodes.
