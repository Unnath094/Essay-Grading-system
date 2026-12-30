/* ============================================================
   GRADING ENGINE
   - Heuristic Simulation Mode when no Anthropic API key is set
   - Direct Anthropic Messages API integration when key is provided
   ============================================================ */

const THESIS_MARKERS = [
  'this essay argues', 'this essay contends', 'this essay examines',
  'argues that', 'contends that', 'demonstrates that', 'paradox',
  'therefore', 'consequently', 'furthermore', 'nevertheless', 'whereas',
  'simultaneously', 'structural', 'framework', 'intervention', 'evidence thus supports'
];

const EVIDENCE_MARKERS = [
  'research', 'study', 'studies', 'et al', 'found that', 'percent', '%',
  'million', 'billion', 'trillion', 'university', 'stanford', 'who',
  'world health organization', 'congress', 'act', 'program', 'pilot',
  'science', 'microsoft', 'nhs', 'barda', 'stockton', 'kenya', 'france',
  'eu', 'uk', 'california', 'records', 'empirical', 'data', '1987', '2018', '2022', '2050'
];

const TRANSITION_MARKERS = [
  'however', 'yet ', 'moreover', 'therefore', 'thus ', 'consequently',
  'on the one hand', 'on the other hand', 'given these', 'in addition',
  'neither', 'for example', 'first,', 'in conclusion', 'overall'
];

const INFORMAL_AND_ERROR_PATTERNS = [
  /\band stuff\b/g,
  /\bmore good\b/g,
  /\bmore worse\b/g,
  /\btodays\b/g,
  /\btheir is\b/g,
  /\bthis problems\b/g,
  /\bdont\b/g,
  /\bits a\b/g,
  /\bits too\b/g,
  /\bgasses\b/g,
  /\bbetter then\b/g,
  /\bgood to\./g,
  /\bvery obvious\b/g,
  /\bbefore internet\b/g,
  /\balso\b/g
];

const SYSTEM_PROMPT = `You are an expert essay grader. Score the essay on exactly four dimensions, each an integer 0-25:
1. thesis   — clarity, originality, consistency of the central claim
2. evidence — quality, relevance, and integration of supporting evidence
3. org      — structure, transitions, and paragraph construction
4. lang     — word choice, sentence variety, register, and mechanics

Respond ONLY with valid JSON, no other text, no markdown fences:
{"thesis":<int>,"evidence":<int>,"org":<int>,"lang":<int>,"feedback":"<2-3 sentence summary>"}`;

function clampScore(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(25, Math.round(num)));
}

function countPatternMatches(lowerText, patterns) {
  let count = 0;
  for (const item of patterns) {
    if (typeof item === 'string') {
      if (lowerText.includes(item)) count += 1;
    } else {
      const matches = lowerText.match(item);
      if (matches) count += matches.length;
    }
  }
  return count;
}

function extractEssayFeatures(text) {
  const trimmed = String(text || '').trim();
  const lower = trimmed.toLowerCase();
  const paragraphs = trimmed.split(/\n\s*\n/).filter(Boolean);
  const words = trimmed.split(/\s+/).filter(Boolean);
  const cleanWords = lower
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const uniqueWords = new Set(cleanWords);
  const sentences = trimmed.split(/[.!?]+/).map(s => s.trim()).filter(Boolean);

  const wordCount = words.length;
  const paragraphCount = paragraphs.length;
  const sentenceCount = Math.max(1, sentences.length);
  const avgSentenceLen = wordCount / sentenceCount;
  const avgWordLen = cleanWords.length
    ? cleanWords.reduce((sum, w) => sum + w.length, 0) / cleanWords.length
    : 0;
  const lexicalDiversity = cleanWords.length ? uniqueWords.size / cleanWords.length : 0;
  const numericCount = (trimmed.match(/\$?\d[\d,.]*%?/g) || []).length;
  const hasEmDashOrQuotes = /[—""“”]/.test(trimmed);

  const thesisHits = countPatternMatches(lower, THESIS_MARKERS);
  const evidenceHits = countPatternMatches(lower, EVIDENCE_MARKERS);
  const transitionHits = countPatternMatches(lower, TRANSITION_MARKERS);
  const errorHits = countPatternMatches(lower, INFORMAL_AND_ERROR_PATTERNS);
  const hasExplicitThesis = /\bthis essay (argues|contends|examines)\b/.test(lower);
  const hasFormulaicOpener = /\b(this essay will (talk about|look at)|in this essay, i will|best invention ever|is very important and everyone should)\b/.test(lower);

  const longWords = cleanWords.filter(w => w.length >= 8).length;
  const complexWordRatio = cleanWords.length ? longWords / cleanWords.length : 0;

  return {
    wordCount,
    paragraphCount,
    sentenceCount,
    avgSentenceLen,
    avgWordLen,
    lexicalDiversity,
    numericCount,
    hasEmDashOrQuotes,
    thesisHits,
    evidenceHits,
    transitionHits,
    errorHits,
    hasExplicitThesis,
    hasFormulaicOpener,
    complexWordRatio
  };
}

function buildSimulatedFeedback(features, scores) {
  const strengths = [];
  const improvements = [];

  if (scores.thesis >= 20) strengths.push('a clear, arguable central claim');
  else improvements.push('sharpening the thesis statement into a more specific, debatable claim');

  if (scores.evidence >= 20) strengths.push('concrete, well-integrated supporting evidence');
  else improvements.push('grounding claims with specific citations, figures, or case studies');

  if (scores.org >= 20) strengths.push('cohesive paragraph structure and transitions');
  else improvements.push('strengthening paragraph transitions and logical progression');

  if (scores.lang >= 20) strengths.push('precise academic register and varied syntax');
  else improvements.push('tightening mechanics, word choice, and sentence variety');

  const lead = strengths.length
    ? `Demonstrates ${strengths.join(' and ')}.`
    : `Presents a basic response (~${features.wordCount} words) that communicates the general topic.`;

  const follow = improvements.length
    ? ` Priority next step: focus on ${improvements.slice(0, 2).join(' and ')}.`
    : ' Maintain this analytical depth by checking counterarguments for subtle edge cases.';

  return `${lead}${follow}`;
}

function computeHeuristicScores(text, options = {}) {
  const jitter = options.deterministic ? 0 : (Math.floor(Math.random() * 3) - 1);
  const jitterSmall = () => (options.deterministic ? 0 : (Math.floor(Math.random() * 3) - 1));
  const f = extractEssayFeatures(text);

  if (f.wordCount < 15) {
    const minimal = clampScore(Math.round(f.wordCount / 3));
    return {
      thesis: minimal,
      evidence: minimal,
      org: minimal,
      lang: minimal,
      total: minimal * 4,
      source: 'simulation',
      feedback: 'The submission is too short to evaluate full argumentation, evidence, and structure. Aim for at least 150 words across multiple paragraphs.'
    };
  }

  let thesis = 8
    + Math.min(8, f.thesisHits * 1.9)
    + (f.hasExplicitThesis ? 4.5 : 0)
    + Math.min(3.5, Math.max(0, (f.complexWordRatio - 0.1) * 28))
    + (f.wordCount >= 220 ? 1.5 : 0)
    - (f.hasFormulaicOpener ? 3.5 : 0)
    - Math.min(5, f.errorHits * 0.7);

  let evidence = 6
    + Math.min(11, f.evidenceHits * 2.1)
    + Math.min(4.5, f.numericCount * 1.2)
    + (f.wordCount >= 220 ? 2 : 0)
    + (f.hasEmDashOrQuotes ? 1.2 : 0)
    - Math.min(5, f.errorHits * 0.6);

  let org = 7
    + Math.min(6.5, f.paragraphCount * 1.8)
    + Math.min(5.5, f.transitionHits * 1.6)
    + (f.avgSentenceLen >= 16 && f.avgSentenceLen <= 28 ? 3.5 : f.avgSentenceLen >= 12 ? 1.5 : -1)
    + (f.hasExplicitThesis ? 2.5 : 0)
    - (f.hasFormulaicOpener ? 2 : 0)
    - Math.min(4, Math.max(0, f.errorHits - 1) * 0.5);

  let lang = 6
    + Math.min(7.5, Math.max(0, (f.avgWordLen - 4.0) * 5.2))
    + Math.min(5.5, Math.max(0, (f.lexicalDiversity - 0.45) * 20))
    + Math.min(4.5, f.complexWordRatio * 20)
    + (f.hasEmDashOrQuotes ? 1.8 : 0)
    - Math.min(9, f.errorHits * 1.15);

  thesis = clampScore(thesis + jitter);
  evidence = clampScore(evidence + jitterSmall());
  org = clampScore(org + jitterSmall());
  lang = clampScore(lang + jitterSmall());

  const scores = { thesis, evidence, org, lang };
  return {
    thesis,
    evidence,
    org,
    lang,
    total: thesis + evidence + org + lang,
    source: 'simulation',
    feedback: buildSimulatedFeedback(f, scores)
  };
}

async function simulateGrade(text, options = {}) {
  const delayMs = typeof options.delayMs === 'number' ? options.delayMs : 420;
  if (delayMs > 0) {
    await new Promise(resolve => setTimeout(resolve, delayMs));
  }
  return computeHeuristicScores(text, options);
}

function parseModelJson(rawText) {
  const cleaned = String(rawText || '').replace(/```json|```/gi, '').trim();
  const parsed = JSON.parse(cleaned);
  const thesis = clampScore(parsed.thesis);
  const evidence = clampScore(parsed.evidence);
  const org = clampScore(parsed.org);
  const lang = clampScore(parsed.lang);
  return {
    thesis,
    evidence,
    org,
    lang,
    total: thesis + evidence + org + lang,
    source: 'anthropic',
    feedback: typeof parsed.feedback === 'string' && parsed.feedback.trim()
      ? parsed.feedback.trim()
      : 'No written feedback returned by the model.'
  };
}

async function callAnthropicAPI(apiKey, text) {
  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: 'Grade this essay:\n\n' + text }]
    })
  });

  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error((err.error && err.error.message) || `API request failed (${resp.status})`);
  }

  const data = await resp.json();
  const raw = Array.isArray(data.content)
    ? data.content.map(block => block.text || '').join('')
    : '';
  return parseModelJson(raw);
}

async function gradeEssay(apiKey, text, options = {}) {
  const trimmedKey = String(apiKey || '').trim();
  if (!trimmedKey) {
    return simulateGrade(text, options);
  }
  return callAnthropicAPI(trimmedKey, text);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    clampScore,
    extractEssayFeatures,
    computeHeuristicScores,
    simulateGrade,
    parseModelJson,
    gradeEssay
  };
}
