/* ============================================================
   LOCAL STORAGE PERSISTENCE
   Stores human score edits, AI grades, and custom essays only.
   API keys are intentionally never persisted to storage.
   ============================================================ */

const STORAGE_KEY = 'essay-grading-notebook:v1';

function createEmptyState() {
  return {
    llmScores: {},
    humanOverrides: {},
    customEssays: []
  };
}

function loadStoredState() {
  try {
    if (typeof localStorage === 'undefined') return createEmptyState();
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw);
    return {
      llmScores: parsed && typeof parsed.llmScores === 'object' ? parsed.llmScores : {},
      humanOverrides: parsed && typeof parsed.humanOverrides === 'object' ? parsed.humanOverrides : {},
      customEssays: Array.isArray(parsed && parsed.customEssays) ? parsed.customEssays : []
    };
  } catch {
    return createEmptyState();
  }
}

function saveStoredState(state) {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        llmScores: state.llmScores || {},
        humanOverrides: state.humanOverrides || {},
        customEssays: state.customEssays || []
      })
    );
    return true;
  } catch {
    return false;
  }
}

function clearStoredState() {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { STORAGE_KEY, createEmptyState, loadStoredState, saveStoredState, clearStoredState };
}
