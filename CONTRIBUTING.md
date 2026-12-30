# Contributing

Thank you for your interest in improving **Essay Grading System**!

## Workflow

1. Fork the repository and create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Keep changes focused and modular:
   - Styling and animations live in `css/styles.css`.
   - Rubric definitions and sample essays live in `js/data.js`.
   - Scoring heuristics and API integration live in `js/grading.js`.
   - Chart.js configurations live in `js/charts.js`.
   - Persistence helpers live in `js/storage.js`.
   - DOM interaction and state orchestration live in `js/app.js`.
3. Never commit API keys, secrets, or user-generated `.env` files.
4. Prefer safe DOM APIs (`textContent`, `createElement`) over `innerHTML` when rendering dynamic or API-returned strings.
5. Run the verification suite before opening a pull request:
   ```bash
   node tests/verify.js
   ```
6. Follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `style:`, `docs:`, `test:`, `chore:`).
