# Essay Grading System

A zero-build, dark-mode **Essay Grading Notebook** for rubric-based AI scoring, human-vs-LLM comparison, and multi-run grading consistency testing.

Runs entirely in the browser with a built-in **Offline Heuristic Simulation Mode** so every workflow, chart, and table works right out of the box—with optional **Anthropic Claude API** integration when you supply a key.

![Static HTML5](https://img.shields.io/badge/HTML5-Zero%20Build-60a5fa?style=flat-square)
![Vanilla JS](https://img.shields.io/badge/JavaScript-Modular%20ES-4ade80?style=flat-square)
![Chart.js](https://img.shields.io/badge/Chart.js-4.4.1-fbbf24?style=flat-square)
![License: MIT](https://img.shields.io/badge/License-MIT-a78bfa?style=flat-square)

---

## Key Features

- **4-Dimension Analytic Rubric** — Evaluates *Thesis & argument*, *Evidence & support*, *Organization & flow*, and *Language & style* on a 0–25 scale (100 points total).
- **Animated Ambient Glassmorphism UI** — Dark translucent panels over drifting ambient orbs and a subtle moving grid, with full `prefers-reduced-motion` support.
- **Offline Heuristic Simulation Mode** — No API key required. Analyzes essay length, paragraph structure, transitions, academic markers, evidence indicators, lexical diversity, and mechanical errors to produce realistic rubric scores and tailored feedback.
- **Live Anthropic Claude Integration** — Optionally paste an Anthropic API key (`sk-ant-...`) to grade using `claude-sonnet-4-20250514`. API keys are kept in memory only and are never saved to `localStorage`.
- **LLM vs. Human Comparison** — On-demand batch grading with progress bar, fade-in **Chart.js** grouped bar chart, KPI summary cards (*Avg Human*, *Avg AI*, *Mean Abs Error*, *Strong Agreement %*), and detailed agreement table.
- **Consistency Testing (3× Stability Check)** — Grades the same essay three times in a row, calculates **Mean**, **Standard Deviation**, and **Score Range**, and visualizes dimension stability on a **Chart.js** radar chart.
- **Custom Essay Composer** — Add, grade, persist, and delete your own essays alongside the 10 curated benchmark essays.
- **Live Human Score Editing & Persistence** — Edit human scores on any essay and see totals, comparison bars, KPIs, and charts sync automatically. Saved locally via `localStorage` with a one-click reset button.
- **CSV Export** — Export the full human-vs-AI score breakdown and agreement metrics as an RFC-4180 compliant `.csv` file.
- **Keyboard & Screen Reader Accessible** — Semantic HTML5 landmarks, ARIA `tablist`/`tabpanel` roles, arrow-key tab navigation, live regions, and toast notifications.

---

## Project Structure

```text
Essay-Grading-system/
├── index.html          # Semantic HTML5 shell & accessible tab panels
├── css/
│   └── styles.css      # Animated glassmorphism theme, responsive layout & toasts
├── js/
│   ├── data.js         # Rubric definitions & 10 curated essays (4 quality tiers)
│   ├── storage.js      # Safe localStorage wrapper (scores & custom essays only)
│   ├── grading.js      # Heuristic simulation engine + Anthropic API integration
│   ├── charts.js       # Chart.js bar & radar visualizations with offline fallback
│   └── app.js          # UI controller, KPIs, CSV export & custom essay composer
├── tests/
│   └── verify.js       # Zero-dependency Node.js verification suite
├── CHANGELOG.md        # Release & iteration history
├── CONTRIBUTING.md     # Contribution guidelines
├── LICENSE             # MIT License
└── README.md           # Documentation
```

---

## Quick Start

No build step or package installation is required.

1. Clone the repository:
   ```bash
   git clone https://github.com/Unnath094/Essay-Grading-system.git
   cd Essay-Grading-system
   ```
2. Open `index.html` directly in any modern browser (or serve locally with `npx serve .` / `python -m http.server 8000`).
3. Leave the API key bar blank to use **Simulation Mode**, or enter an Anthropic API key for live LLM grading.

### Running the Verification Script

Requires Node.js 18+:

```bash
node tests/verify.js
```

This verifies rubric totals, dataset integrity, score clamping, heuristic quality-tier ordering (`Excellent > Good > Average > Poor`), markdown-fence JSON parsing, storage fallbacks, local asset paths, and DOM ID alignment.

---

## Security Note

When using a live Anthropic API key directly from the browser:

- The key is sent straight from your browser to `https://api.anthropic.com/v1/messages` using Anthropic's `anthropic-dangerous-direct-browser-access` header.
- It is **never** written to `localStorage`, cookies, or URLs.
- For any shared or public deployment, move API calls behind a server-side proxy so keys remain secret.

---

## Deploying to GitHub Pages

1. Open **Settings → Pages** in your GitHub repository.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Choose `main` and `/ (root)`, then click **Save**.
4. Your app will be live at `https://unnath094.github.io/Essay-Grading-system/`.

---

## License

Released under the [MIT License](LICENSE).
