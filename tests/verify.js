/* ============================================================
   VERIFICATION SUITE (Zero dependencies — runs with Node.js)
   Checks:
   - Syntax/structure of all HTML asset references
   - Sample dataset integrity and rubric totals
   - Heuristic Simulation Mode bounds & quality tier ordering
   - JSON response parser clamping & fence stripping
   - Storage fallback behavior in non-browser environments
   - DOM ID alignment between index.html and js/app.js
   ============================================================ */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const { RUBRIC_CRITERIA, ESSAYS, QUALITY_LABELS, QUALITY_CLASSES } = require(path.join(ROOT, 'js', 'data.js'));
const { computeHeuristicScores, parseModelJson, clampScore } = require(path.join(ROOT, 'js', 'grading.js'));
const { loadStoredState, saveStoredState, clearStoredState } = require(path.join(ROOT, 'js', 'storage.js'));

let passed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`PASS  ${name}`);
  } catch (err) {
    console.error(`FAIL  ${name}\n      ${err.message}`);
    process.exitCode = 1;
  }
}

test('Rubric defines 4 criteria summing to 100 points', () => {
  assert.strictEqual(RUBRIC_CRITERIA.length, 4);
  const weightSum = RUBRIC_CRITERIA.reduce((sum, item) => sum + item.weight, 0);
  assert.strictEqual(weightSum, 100);
});

test('Dataset contains 10 valid sample essays across 4 quality tiers', () => {
  assert.strictEqual(ESSAYS.length, 10);
  const tiers = new Set(ESSAYS.map(e => e.quality));
  ['excellent', 'good', 'average', 'poor'].forEach(tier => {
    assert.ok(tiers.has(tier), `Missing quality tier: ${tier}`);
    assert.ok(QUALITY_LABELS[tier], `Missing label for ${tier}`);
    assert.ok(QUALITY_CLASSES[tier], `Missing CSS class for ${tier}`);
  });

  ESSAYS.forEach(essay => {
    assert.ok(essay.title && essay.text.trim().length > 100, `Invalid essay ${essay.id}`);
    ['thesis', 'evidence', 'org', 'lang'].forEach(key => {
      const val = essay.humanScores[key];
      assert.ok(Number.isInteger(val) && val >= 0 && val <= 25, `Bad score on essay ${essay.id}.${key}: ${val}`);
    });
  });
});

test('clampScore handles bounds and invalid inputs', () => {
  assert.strictEqual(clampScore(-5), 0);
  assert.strictEqual(clampScore(42), 25);
  assert.strictEqual(clampScore(18.6), 19);
  assert.strictEqual(clampScore('not-a-number'), 0);
});

test('Heuristic scorer produces valid bounded scores for every essay', () => {
  ESSAYS.forEach(essay => {
    const result = computeHeuristicScores(essay.text, { deterministic: true });
    ['thesis', 'evidence', 'org', 'lang'].forEach(key => {
      assert.ok(Number.isInteger(result[key]) && result[key] >= 0 && result[key] <= 25);
    });
    assert.strictEqual(result.total, result.thesis + result.evidence + result.org + result.lang);
    assert.strictEqual(result.source, 'simulation');
    assert.ok(typeof result.feedback === 'string' && result.feedback.length > 20);
  });
});

test('Heuristic scorer preserves average quality tier ordering (Excellent > Good > Average > Poor)', () => {
  const avgByTier = {};
  ['excellent', 'good', 'average', 'poor'].forEach(tier => {
    const subset = ESSAYS.filter(e => e.quality === tier);
    const total = subset.reduce((sum, e) => sum + computeHeuristicScores(e.text, { deterministic: true }).total, 0);
    avgByTier[tier] = total / subset.length;
  });

  console.log('      Tier averages:', Object.entries(avgByTier).map(([k, v]) => `${k}=${v.toFixed(1)}`).join(', '));
  assert.ok(avgByTier.excellent > avgByTier.good, 'Expected excellent > good');
  assert.ok(avgByTier.good > avgByTier.average, 'Expected good > average');
  assert.ok(avgByTier.average > avgByTier.poor, 'Expected average > poor');
});

test('Heuristic scorer handles very short inputs safely', () => {
  const result = computeHeuristicScores('Too short.', { deterministic: true });
  assert.ok(result.total >= 0 && result.total <= 100);
  assert.ok(result.feedback.toLowerCase().includes('short'));
});

test('parseModelJson strips markdown fences and clamps out-of-range scores', () => {
  const parsed = parseModelJson('```json\n{"thesis":28,"evidence":-3,"org":19.4,"lang":22,"feedback":" Clear structure. "}\n```');
  assert.strictEqual(parsed.thesis, 25);
  assert.strictEqual(parsed.evidence, 0);
  assert.strictEqual(parsed.org, 19);
  assert.strictEqual(parsed.lang, 22);
  assert.strictEqual(parsed.total, 66);
  assert.strictEqual(parsed.source, 'anthropic');
  assert.strictEqual(parsed.feedback, 'Clear structure.');
});

test('Storage helpers degrade gracefully outside browser', () => {
  const state = loadStoredState();
  assert.deepStrictEqual(state, { llmScores: {}, humanOverrides: {}, customEssays: [] });
  assert.strictEqual(saveStoredState(state), false);
  assert.strictEqual(clearStoredState(), false);
});

test('index.html references existing local CSS/JS assets and all static DOM IDs used by app.js', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const assetMatches = [...html.matchAll(/(?:href|src)="((?!https?:)[^"]+)"/g)].map(m => m[1]);
  assert.ok(assetMatches.length >= 6, 'Expected local stylesheet and script references');
  assetMatches.forEach(rel => {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing asset referenced by index.html: ${rel}`);
  });

  const htmlIds = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
  const appSource = fs.readFileSync(path.join(ROOT, 'js', 'app.js'), 'utf8');
  const staticIdLookups = [...appSource.matchAll(/getElementById\('([^']+)'\)/g)].map(m => m[1]);
  staticIdLookups.forEach(id => {
    assert.ok(htmlIds.has(id), `app.js references missing DOM id: #${id}`);
  });
});

if (!process.exitCode) {
  console.log(`\nAll ${passed} verification checks passed.`);
}
