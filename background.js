// JobFill AI — Background Service Worker Entry Point
try {
  importScripts('env-keys.generated.js');
} catch (err) {
  console.warn('JobFill AI: Environment key config is unavailable; using extension storage.');
}

importScripts(
  'src/shared/utils/utils.js',
  'src/shared/constants/rules.js',
  'src/background/llm/llm-client.js',
  'src/background/parser/resume-parser.js',
  'src/background/form-engine/form-evaluator.js'
);

// In-memory cache for precomputed responses (TTL: 15 minutes)
const precomputeCache = new Map();
const CACHE_TTL_MS = 15 * 60 * 1000;

function computeCacheKey(url, fields) {
  const fieldSignatures = (fields || []).map((f) => `${f.id || ''}:${f.label || ''}:${f.tag || ''}`).join('|');
  const cleanUrl = (url || '').split('#')[0].split('?')[0];
  return `${cleanUrl}::${fieldSignatures}`;
}

async function getValuesCached(params) {
  const { resumeText, fields = [], pageContext = {} } = params;
  if (!fields.length) return { values: [] };

  const cacheKey = computeCacheKey(pageContext.url, fields);
  const cached = precomputeCache.get(cacheKey);
  if (cached && cached.values && cached.values.length > 0 && (Date.now() - cached.timestamp < CACHE_TTL_MS)) {
    console.log(`⚡ JobFill AI: Cache hit for ${pageContext.url} (${cached.values.length} values)`);
    return { values: cached.values, fromCache: true };
  }

  const result = await self.JobFill.Evaluator.getValues({ resumeText, fields, pageContext });
  if (result && Array.isArray(result.values) && result.values.length > 0) {
    if (precomputeCache.size > 50) {
      const oldestKey = precomputeCache.keys().next().value;
      precomputeCache.delete(oldestKey);
    }
    precomputeCache.set(cacheKey, {
      timestamp: Date.now(),
      values: result.values
    });
  }
  return result;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'JOBFILL_PRECOMPUTE') {
    getValuesCached(message)
      .then((res) => sendResponse({ ...res, precomputed: true }))
      .catch((err) => sendResponse({ error: err.message }));
    return true;
  }
  if (message.type === 'JOBFILL_GET_VALUES') {
    getValuesCached(message)
      .then(sendResponse)
      .catch((err) => sendResponse({ error: err.message }));
    return true;
  }
  if (message.type === 'JOBFILL_PARSE_RESUME') {
    self.JobFill.ResumeParser.parseResume(message.resumeText)
      .then(sendResponse)
      .catch((err) => sendResponse({ error: err.message }));
    return true;
  }
  if (message.type === 'JOBFILL_EXTRACT_SKILLS') {
    self.JobFill.ResumeParser.extractSkillsFromResume(message.resumeText)
      .then(sendResponse)
      .catch((err) => sendResponse({ error: err.message }));
    return true;
  }
  if (message.type === 'JOBFILL_CLEAR_CACHE') {
    precomputeCache.clear();
    sendResponse({ ok: true });
    return true;
  }
});