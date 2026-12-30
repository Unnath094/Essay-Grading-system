/* ============================================================
   ESSAY GRADING NOTEBOOK — APPLICATION CONTROLLER
   ============================================================ */

const SCORE_KEYS = ['thesis', 'evidence', 'org', 'lang'];
const TAB_ORDER = ['rubric', 'grade', 'compare', 'consistency'];

const appState = loadStoredState();
let currentEssayId = 1;
let consResults = [];
let hasRunBatch = false;

/* ============================================================
   HELPERS
   ============================================================ */
function getAllEssays() {
  return [...ESSAYS, ...(appState.customEssays || [])];
}

function getEssayById(id) {
  return getAllEssays().find(e => e.id === id) || ESSAYS[0];
}

function getHumanScores(essay) {
  const override = appState.humanOverrides && appState.humanOverrides[essay.id];
  return override ? { ...override } : { ...essay.humanScores };
}

function getHumanTotal(essay) {
  const scores = getHumanScores(essay);
  return SCORE_KEYS.reduce((sum, key) => sum + (Number(scores[key]) || 0), 0);
}

function countWords(text) {
  return String(text || '').trim().split(/\s+/).filter(Boolean).length;
}

function formatReadTime(wordCount) {
  const mins = Math.max(1, Math.ceil(wordCount / 200));
  return `~${mins} min read`;
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

function getApiKey() {
  const input = document.getElementById('apiKeyInput');
  return input ? input.value.trim() : '';
}

function setProgress(barId, fillId, pct) {
  const bar = document.getElementById(barId);
  const fill = document.getElementById(fillId);
  if (!bar || !fill) return;
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  bar.setAttribute('aria-valuenow', String(clamped));
  fill.style.width = `${clamped}%`;
}

function createQualityBadge(quality) {
  const span = document.createElement('span');
  span.className = `quality-badge ${QUALITY_CLASSES[quality] || QUALITY_CLASSES.custom}`;
  span.textContent = QUALITY_LABELS[quality] || 'Custom';
  return span;
}

/* ============================================================
   INITIALIZATION
   ============================================================ */
document.addEventListener('DOMContentLoaded', initApp);

function initApp() {
  renderRubric();
  buildEssaySelector();
  buildConsistencySelect();
  bindEvents();
  loadEssay(currentEssayId);

  if (Object.keys(appState.llmScores).length > 0) {
    const batchBtn = document.getElementById('batchBtn');
    const exportCsvBtn = document.getElementById('exportCsvBtn');
    if (exportCsvBtn) exportCsvBtn.disabled = false;
    if (batchBtn && getAllEssays().every(e => Boolean(appState.llmScores[e.id]))) {
      hasRunBatch = true;
      batchBtn.textContent = '\u21BB Re-grade all essays';
    }
  }
}

function bindEvents() {
  const apiKeyInput = document.getElementById('apiKeyInput');
  if (apiKeyInput) {
    apiKeyInput.addEventListener('input', updateApiStatus);
  }

  document.querySelectorAll('.tab').forEach(tabBtn => {
    tabBtn.addEventListener('click', () => switchTab(tabBtn.dataset.tab));
    tabBtn.addEventListener('keydown', handleTabKeydown);
  });

  SCORE_KEYS.forEach(key => {
    const input = document.getElementById(`h-${key}`);
    if (input) input.addEventListener('input', handleHumanScoreInput);
  });

  const gradeBtn = document.getElementById('gradeBtn');
  if (gradeBtn) gradeBtn.addEventListener('click', gradeCurrentEssay);

  const batchBtn = document.getElementById('batchBtn');
  if (batchBtn) batchBtn.addEventListener('click', () => runBatchGrading(hasRunBatch));

  const consBtn = document.getElementById('consBtn');
  if (consBtn) consBtn.addEventListener('click', runConsistencyTest);

  const exportCsvBtn = document.getElementById('exportCsvBtn');
  if (exportCsvBtn) exportCsvBtn.addEventListener('click', exportComparisonCsv);

  const resetDataBtn = document.getElementById('resetDataBtn');
  if (resetDataBtn) resetDataBtn.addEventListener('click', handleResetData);

  const toggleCustomBtn = document.getElementById('toggleCustomBtn');
  if (toggleCustomBtn) toggleCustomBtn.addEventListener('click', () => toggleCustomForm());

  const cancelCustomBtn = document.getElementById('cancelCustomBtn');
  if (cancelCustomBtn) cancelCustomBtn.addEventListener('click', () => toggleCustomForm(false));

  const customEssayForm = document.getElementById('customEssayForm');
  if (customEssayForm) customEssayForm.addEventListener('submit', handleCustomEssaySubmit);

  const customTextInput = document.getElementById('customTextInput');
  if (customTextInput) customTextInput.addEventListener('input', updateCustomWordPreview);

  const deleteCustomBtn = document.getElementById('deleteCustomBtn');
  if (deleteCustomBtn) deleteCustomBtn.addEventListener('click', handleDeleteCustomEssay);
}

function updateApiStatus() {
  const val = getApiKey();
  const statusEl = document.getElementById('apiStatus');
  if (!statusEl) return;

  if (val === '') {
    statusEl.textContent = 'Simulation Mode';
    statusEl.className = 'api-status sim';
  } else if (val.startsWith('sk-')) {
    statusEl.textContent = 'API Ready';
    statusEl.className = 'api-status ok';
  } else {
    statusEl.textContent = 'Invalid Key';
    statusEl.className = 'api-status missing';
  }
}

/* ============================================================
   RUBRIC & TABS
   ============================================================ */
function renderRubric() {
  const grid = document.getElementById('rubricGrid');
  if (!grid) return;
  grid.textContent = '';

  RUBRIC_CRITERIA.forEach(item => {
    const card = document.createElement('article');
    card.className = 'rubric-card';

    const weight = document.createElement('span');
    weight.className = 'rubric-weight';
    weight.textContent = `${item.weight} pts`;

    const title = document.createElement('h3');
    title.textContent = item.title;

    const desc = document.createElement('p');
    desc.textContent = item.description;

    card.append(weight, title, desc);
    grid.appendChild(card);
  });
}

function switchTab(name) {
  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === `tab-${name}`);
  });
  document.querySelectorAll('.tab').forEach(btn => {
    const active = btn.dataset.tab === name;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
}

function handleTabKeydown(event) {
  const currentIdx = TAB_ORDER.indexOf(event.currentTarget.dataset.tab);
  if (currentIdx === -1) return;

  let nextIdx = -1;
  if (event.key === 'ArrowRight') nextIdx = (currentIdx + 1) % TAB_ORDER.length;
  else if (event.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + TAB_ORDER.length) % TAB_ORDER.length;
  else if (event.key === 'Home') nextIdx = 0;
  else if (event.key === 'End') nextIdx = TAB_ORDER.length - 1;

  if (nextIdx !== -1) {
    event.preventDefault();
    const targetTab = TAB_ORDER[nextIdx];
    switchTab(targetTab);
    const btn = document.getElementById(`tab-btn-${targetTab}`);
    if (btn) btn.focus();
  }
}

/* ============================================================
   ESSAY SELECTOR & GRADE TAB
   ============================================================ */
function buildEssaySelector() {
  const wrap = document.getElementById('essaySelector');
  if (!wrap) return;
  wrap.textContent = '';

  getAllEssays().forEach(essay => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `essay-btn${essay.id === currentEssayId ? ' active' : ''}`;
    btn.dataset.essayId = String(essay.id);
    btn.textContent = `${essay.title} `;
    btn.appendChild(createQualityBadge(essay.quality));
    btn.addEventListener('click', () => {
      currentEssayId = essay.id;
      document.querySelectorAll('.essay-btn').forEach(b => {
        b.classList.toggle('active', Number(b.dataset.essayId) === essay.id);
      });
      loadEssay(essay.id);
    });
    wrap.appendChild(btn);
  });
}

function buildConsistencySelect() {
  const sel = document.getElementById('consistencySelect');
  if (!sel) return;
  const previous = sel.value;
  sel.textContent = '';

  getAllEssays().forEach(essay => {
    const opt = document.createElement('option');
    opt.value = String(essay.id);
    opt.textContent = `${essay.title} — ${QUALITY_LABELS[essay.quality] || 'Custom'}`;
    sel.appendChild(opt);
  });

  if (previous && [...sel.options].some(o => o.value === previous)) {
    sel.value = previous;
  }
}

function loadEssay(id) {
  const essay = getEssayById(id);
  currentEssayId = essay.id;

  const words = countWords(essay.text);
  document.getElementById('essayText').textContent = essay.text;
  document.getElementById('essayWordCount').textContent = `${words} words`;
  document.getElementById('essayReadTime').textContent = formatReadTime(words);

  const tagWrap = document.getElementById('essayQualityTag');
  tagWrap.textContent = '';
  tagWrap.appendChild(createQualityBadge(essay.quality));

  const deleteBtn = document.getElementById('deleteCustomBtn');
  if (deleteBtn) {
    deleteBtn.hidden = essay.quality !== 'custom';
  }

  const humanScores = getHumanScores(essay);
  SCORE_KEYS.forEach(key => {
    document.getElementById(`h-${key}`).value = humanScores[key];
  });
  updateHumanTotalDisplay();

  const saved = appState.llmScores[essay.id];
  if (saved) {
    showLLMScores(saved, false);
    renderFeedback(saved);
  } else {
    [...SCORE_KEYS, 'total'].forEach(key => {
      document.getElementById(`l-${key}`).textContent = '\u2014';
    });
    const fb = document.getElementById('feedbackBox');
    fb.style.display = 'none';
    fb.textContent = '';
  }
}

function handleHumanScoreInput(event) {
  const raw = event.target.value;
  if (raw !== '') {
    const clamped = clampScore(raw);
    if (String(clamped) !== raw) event.target.value = String(clamped);
  }

  const nextScores = {};
  SCORE_KEYS.forEach(key => {
    const val = document.getElementById(`h-${key}`).value;
    nextScores[key] = clampScore(val === '' ? 0 : val);
  });

  appState.humanOverrides[currentEssayId] = nextScores;
  saveStoredState(appState);
  updateHumanTotalDisplay();

  if (document.getElementById('compareChartArea').classList.contains('visible')) {
    refreshCompareView();
  }
}

function updateHumanTotalDisplay() {
  const total = SCORE_KEYS.reduce((sum, key) => {
    const val = document.getElementById(`h-${key}`).value;
    return sum + clampScore(val === '' ? 0 : val);
  }, 0);
  document.getElementById('h-total').textContent = String(total);
}

function showLLMScores(scores, animate = true) {
  const fields = [...SCORE_KEYS, 'total'];
  fields.forEach(key => {
    const el = document.getElementById(`l-${key}`);
    if (!el) return;
    el.textContent = String(scores[key]);
    if (animate) {
      el.classList.add('flash');
      setTimeout(() => el.classList.remove('flash'), 750);
    }
  });
}

function renderFeedback(result) {
  const fb = document.getElementById('feedbackBox');
  fb.textContent = '';

  const heading = document.createElement('strong');
  heading.textContent = 'AI Analysis';

  const body = document.createElement('p');
  body.textContent = result.feedback || 'No feedback available.';

  const source = document.createElement('span');
  source.className = 'feedback-source';
  source.textContent = result.source === 'anthropic'
    ? 'Scored via Anthropic Claude API'
    : 'Scored via Offline Heuristic Simulation Mode';

  fb.append(heading, body, source);
  fb.style.display = 'block';
}

function setButtonLoading(btn, labelText) {
  btn.disabled = true;
  btn.textContent = '';
  const spinner = document.createElement('span');
  spinner.className = 'spinner';
  btn.append(spinner, document.createTextNode(` ${labelText}`));
}

async function gradeCurrentEssay() {
  const key = getApiKey();
  const btn = document.getElementById('gradeBtn');
  const essay = getEssayById(currentEssayId);

  setButtonLoading(btn, 'Grading\u2026');
  try {
    const result = await gradeEssay(key, essay.text);
    appState.llmScores[essay.id] = result;
    saveStoredState(appState);
    showLLMScores(result, true);
    renderFeedback(result);
    const exportCsvBtn = document.getElementById('exportCsvBtn');
    if (exportCsvBtn) exportCsvBtn.disabled = false;
    if (document.getElementById('compareChartArea').classList.contains('visible')) {
      refreshCompareView();
    }
    showToast(`Graded ${essay.title}: ${result.total}/100`, 'success');
  } catch (err) {
    showToast(`Grading error: ${err.message}`, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = '\uD83E\uDD16 Grade with AI';
  }
}

/* ============================================================
   COMPARE TAB
   ============================================================ */
function refreshCompareView() {
  const essays = getAllEssays();
  updateComparisonKpis(essays);
  renderComparisonChart(
    document.getElementById('compChart'),
    essays,
    getHumanTotal,
    appState.llmScores
  );
  renderCompTable(essays);
  const exportCsvBtn = document.getElementById('exportCsvBtn');
  if (exportCsvBtn) {
    exportCsvBtn.disabled = essays.every(e => !appState.llmScores[e.id]);
  }
}

function updateComparisonKpis(essays) {
  const graded = essays.filter(e => appState.llmScores[e.id] && appState.llmScores[e.id].source !== 'error');
  const avgHumanEl = document.getElementById('kpi-avg-human');
  const avgAiEl = document.getElementById('kpi-avg-ai');
  const maeEl = document.getElementById('kpi-mae');
  const agreeEl = document.getElementById('kpi-agreement');
  if (!avgHumanEl || !avgAiEl || !maeEl || !agreeEl) return;

  if (graded.length === 0) {
    avgHumanEl.textContent = '\u2014';
    avgAiEl.textContent = '\u2014';
    maeEl.textContent = '\u2014';
    agreeEl.textContent = '\u2014';
    return;
  }

  const humanTotals = graded.map(e => getHumanTotal(e));
  const aiTotals = graded.map(e => appState.llmScores[e.id].total);
  const diffs = graded.map((e, i) => Math.abs(aiTotals[i] - humanTotals[i]));
  const strongCount = diffs.filter(d => d <= 5).length;

  const avgHuman = humanTotals.reduce((a, b) => a + b, 0) / graded.length;
  const avgAi = aiTotals.reduce((a, b) => a + b, 0) / graded.length;
  const mae = diffs.reduce((a, b) => a + b, 0) / graded.length;
  const strongPct = (strongCount / graded.length) * 100;

  avgHumanEl.textContent = avgHuman.toFixed(1);
  avgAiEl.textContent = avgAi.toFixed(1);
  maeEl.textContent = mae.toFixed(1);
  agreeEl.textContent = `${Math.round(strongPct)}%`;
}

function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function exportComparisonCsv() {
  const essays = getAllEssays();
  const headers = [
    'Essay',
    'Quality',
    'Word Count',
    'Human Thesis',
    'Human Evidence',
    'Human Org',
    'Human Lang',
    'Human Total',
    'AI Thesis',
    'AI Evidence',
    'AI Org',
    'AI Lang',
    'AI Total',
    'Diff (AI - Human)',
    'Agreement',
    'Source'
  ];

  const rows = essays.map(essay => {
    const h = getHumanScores(essay);
    const hTotal = getHumanTotal(essay);
    const ai = appState.llmScores[essay.id];
    const diff = ai ? ai.total - hTotal : '';
    const abs = ai ? Math.abs(diff) : null;
    const agree = !ai ? 'Pending' : abs <= 5 ? 'Strong' : abs <= 10 ? 'Moderate' : 'Weak';
    return [
      essay.title,
      QUALITY_LABELS[essay.quality] || 'Custom',
      countWords(essay.text),
      h.thesis,
      h.evidence,
      h.org,
      h.lang,
      hTotal,
      ai ? ai.thesis : '',
      ai ? ai.evidence : '',
      ai ? ai.org : '',
      ai ? ai.lang : '',
      ai ? ai.total : '',
      diff,
      agree,
      ai ? ai.source : ''
    ].map(csvEscape).join(',');
  });

  const csvContent = [headers.map(csvEscape).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'essay-grading-comparison.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast('Exported comparison table to CSV.', 'success');
}

function handleResetData() {
  clearStoredState();
  appState.llmScores = {};
  appState.humanOverrides = {};
  appState.customEssays = [];
  hasRunBatch = false;
  consResults = [];

  if (!getAllEssays().some(e => e.id === currentEssayId)) {
    currentEssayId = ESSAYS[0].id;
  }

  buildEssaySelector();
  buildConsistencySelect();
  loadEssay(currentEssayId);

  document.getElementById('compareChartArea').classList.remove('visible');
  document.getElementById('consChartArea').classList.remove('visible');
  document.getElementById('batchBtn').textContent = '\u25B6 Grade all essays';
  const exportCsvBtn = document.getElementById('exportCsvBtn');
  if (exportCsvBtn) exportCsvBtn.disabled = true;

  showToast('Cleared saved grades and human score edits.', 'info');
}

/* ============================================================
   CUSTOM ESSAY COMPOSER
   ============================================================ */
function toggleCustomForm(forceOpen) {
  const form = document.getElementById('customEssayForm');
  const toggleBtn = document.getElementById('toggleCustomBtn');
  if (!form || !toggleBtn) return;

  const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : form.hidden;
  form.hidden = !shouldOpen;
  toggleBtn.setAttribute('aria-expanded', String(shouldOpen));

  if (shouldOpen) {
    document.getElementById('customTitleInput').focus();
  }
}

function updateCustomWordPreview() {
  const text = document.getElementById('customTextInput').value;
  document.getElementById('customWordPreview').textContent = `${countWords(text)} words`;
}

function handleCustomEssaySubmit(event) {
  event.preventDefault();
  const titleInput = document.getElementById('customTitleInput');
  const textInput = document.getElementById('customTextInput');

  const rawTitle = titleInput.value.trim();
  const rawText = textInput.value.trim();
  const words = countWords(rawText);

  if (words < 10) {
    showToast('Please enter at least 10 words for your essay.', 'warn');
    textInput.focus();
    return;
  }

  const nextNum = (appState.customEssays || []).length + 1;
  const newEssay = {
    id: Date.now(),
    quality: 'custom',
    title: rawTitle || `Custom ${nextNum}`,
    text: rawText,
    humanScores: { thesis: 15, evidence: 15, org: 15, lang: 15 }
  };

  appState.customEssays.push(newEssay);
  saveStoredState(appState);

  titleInput.value = '';
  textInput.value = '';
  updateCustomWordPreview();
  toggleCustomForm(false);

  currentEssayId = newEssay.id;
  buildEssaySelector();
  buildConsistencySelect();
  loadEssay(newEssay.id);
  if (document.getElementById('compareChartArea').classList.contains('visible')) {
    refreshCompareView();
  }
  showToast(`Added "${newEssay.title}". Ready to grade!`, 'success');
}

function handleDeleteCustomEssay() {
  const essay = getEssayById(currentEssayId);
  if (essay.quality !== 'custom') return;

  appState.customEssays = appState.customEssays.filter(e => e.id !== essay.id);
  delete appState.llmScores[essay.id];
  delete appState.humanOverrides[essay.id];
  saveStoredState(appState);

  currentEssayId = ESSAYS[0].id;
  buildEssaySelector();
  buildConsistencySelect();
  loadEssay(currentEssayId);
  if (document.getElementById('compareChartArea').classList.contains('visible')) {
    refreshCompareView();
  }
  showToast(`Deleted "${essay.title}".`, 'info');
}

async function runBatchGrading(force = false) {
  const key = getApiKey();
  const essays = getAllEssays();
  const btn = document.getElementById('batchBtn');
  const bar = document.getElementById('batchProgress');

  btn.disabled = true;
  bar.style.display = 'block';
  setProgress('batchProgress', 'batchFill', 0);

  let errorCount = 0;
  for (let i = 0; i < essays.length; i += 1) {
    const essay = essays[i];
    setButtonLoading(btn, `Grading ${i + 1}/${essays.length}\u2026`);
    if (force || !appState.llmScores[essay.id]) {
      try {
        appState.llmScores[essay.id] = await gradeEssay(key, essay.text, { delayMs: key ? 0 : 120 });
      } catch (err) {
        errorCount += 1;
        appState.llmScores[essay.id] = {
          thesis: 0,
          evidence: 0,
          org: 0,
          lang: 0,
          total: 0,
          source: 'error',
          feedback: `API error: ${err.message}`
        };
      }
    }
    setProgress('batchProgress', 'batchFill', ((i + 1) / essays.length) * 100);
  }

  saveStoredState(appState);
  hasRunBatch = true;
  bar.style.display = 'none';
  btn.disabled = false;
  btn.textContent = '\u21BB Re-grade all essays';

  const chartArea = document.getElementById('compareChartArea');
  chartArea.classList.add('visible');
  refreshCompareView();

  if (currentEssayId && appState.llmScores[currentEssayId]) {
    showLLMScores(appState.llmScores[currentEssayId], false);
    renderFeedback(appState.llmScores[currentEssayId]);
  }

  if (errorCount > 0) {
    showToast(`Completed with ${errorCount} API error(s). Check your API key.`, 'warn');
  } else {
    showToast(
      `Graded ${essays.length} essays (${key ? 'Anthropic API' : 'Simulation Mode'}).`,
      'success'
    );
  }
}

function renderCompTable(essays) {
  const tbody = document.getElementById('compTableBody');
  tbody.textContent = '';

  essays.forEach(essay => {
    const human = getHumanTotal(essay);
    const result = appState.llmScores[essay.id];
    const llm = result ? result.total : null;
    const diff = result ? llm - human : null;
    const abs = result ? Math.abs(diff) : null;
    const agreeLabel = !result ? 'Pending' : abs <= 5 ? 'Strong' : abs <= 10 ? 'Moderate' : 'Weak';
    const agreeColor = !result
      ? 'var(--text-secondary)'
      : abs <= 5
        ? 'var(--green)'
        : abs <= 10
          ? 'var(--amber)'
          : 'var(--red)';

    const tr = document.createElement('tr');

    const tdTitle = document.createElement('td');
    tdTitle.textContent = essay.title;

    const tdQuality = document.createElement('td');
    tdQuality.appendChild(createQualityBadge(essay.quality));

    const tdHuman = document.createElement('td');
    tdHuman.appendChild(createBarCell(human, 'bar-h', String(human)));

    const tdAi = document.createElement('td');
    tdAi.appendChild(createBarCell(result ? llm : 0, 'bar-l', result ? String(llm) : '\u2014'));

    const tdDiff = document.createElement('td');
    tdDiff.className = !result ? 'diff-neu' : diff > 0 ? 'diff-pos' : diff < 0 ? 'diff-neg' : 'diff-neu';
    tdDiff.textContent = !result ? '\u2014' : diff > 0 ? `+${diff}` : String(diff);

    const tdAgree = document.createElement('td');
    tdAgree.style.color = agreeColor;
    tdAgree.style.fontWeight = '600';
    tdAgree.textContent = agreeLabel;

    tr.append(tdTitle, tdQuality, tdHuman, tdAi, tdDiff, tdAgree);
    tbody.appendChild(tr);
  });
}

function createBarCell(widthPct, fillClass, labelText) {
  const wrap = document.createElement('div');
  wrap.className = 'bar-wrap';

  const bg = document.createElement('div');
  bg.className = 'bar-bg';

  const fill = document.createElement('div');
  fill.className = `bar-fill ${fillClass}`;
  fill.style.width = `${Math.max(0, Math.min(100, widthPct))}%`;

  const num = document.createElement('span');
  num.className = 'num-strong';
  num.textContent = labelText;

  bg.appendChild(fill);
  wrap.append(bg, num);
  return wrap;
}

/* ============================================================
   CONSISTENCY TAB
   ============================================================ */
async function runConsistencyTest() {
  const key = getApiKey();
  const essayId = Number(document.getElementById('consistencySelect').value);
  const essay = getEssayById(essayId);
  const btn = document.getElementById('consBtn');
  const bar = document.getElementById('consProgress');

  btn.disabled = true;
  bar.style.display = 'block';
  setProgress('consProgress', 'consFill', 0);
  consResults = [];

  const scoreEls = [1, 2, 3].map(n => document.getElementById(`cons-s${n}`));
  const detailEls = [1, 2, 3].map(n => document.getElementById(`cons-d${n}`));

  scoreEls.forEach(el => {
    el.textContent = '\u2026';
    el.style.color = 'var(--text-secondary)';
  });
  detailEls.forEach(el => {
    el.textContent = '';
  });

  for (let i = 0; i < 3; i += 1) {
    setButtonLoading(btn, `Run ${i + 1}/3 in progress\u2026`);
    try {
      const result = await gradeEssay(key, essay.text, { delayMs: key ? 0 : 280 });
      consResults.push(result);
      scoreEls[i].textContent = String(result.total);
      scoreEls[i].style.color = 'var(--text)';
      detailEls[i].textContent = `T:${result.thesis} E:${result.evidence} O:${result.org} L:${result.lang}`;
    } catch {
      consResults.push({ thesis: 0, evidence: 0, org: 0, lang: 0, total: 0 });
      scoreEls[i].textContent = 'Err';
      scoreEls[i].style.color = 'var(--red)';
    }
    setProgress('consProgress', 'consFill', ((i + 1) / 3) * 100);
  }

  bar.style.display = 'none';
  btn.disabled = false;
  btn.textContent = '\u21BB Run again';

  const totals = consResults.map(r => r.total);
  const mean = totals.reduce((sum, x) => sum + x, 0) / totals.length;
  const variance = totals.reduce((sum, x) => sum + (x - mean) ** 2, 0) / totals.length;
  const std = Math.sqrt(variance);
  const range = Math.max(...totals) - Math.min(...totals);

  document.getElementById('cons-mean').textContent = mean.toFixed(1);
  document.getElementById('cons-std').textContent = std.toFixed(2);
  document.getElementById('cons-range').textContent = String(range);

  document.getElementById('consChartArea').classList.add('visible');
  renderConsistencyChart(document.getElementById('consChart'), consResults);
  showToast(`Consistency test complete for ${essay.title}.`, 'success');
}
