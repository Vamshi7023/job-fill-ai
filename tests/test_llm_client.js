const assert = require('assert');

console.log('Testing LLM provider selection and failure handling...\n');

global.window = global;

let storedKeys = {};
global.chrome = {
  storage: {
    local: {
      get: async (requested) => {
        const keys = Array.isArray(requested) ? requested : [requested];
        return Object.fromEntries(keys.map((key) => [key, storedKeys[key]]));
      }
    }
  }
};

require('../src/background/llm/llm-client.js');
const llm = global.window.JobFill.LLM;
const originalFetch = global.fetch;

function geminiResponse(text) {
  return {
    ok: true,
    status: 200,
    json: async () => ({
      candidates: [{ content: { parts: [{ text }] } }]
    })
  };
}

function errorResponse(status, text) {
  return {
    ok: false,
    status,
    text: async () => text
  };
}

async function runTests() {
  assert.deepStrictEqual(llm.GEMINI_MODELS, ['gemini-3.5-flash-lite', 'gemini-3.8-flash']);
  assert.deepStrictEqual(llm.OPENROUTER_MODELS, ['openrouter/free']);
  console.log('  ✓ Current Gemini models and OpenRouter free router are configured');

  global.JobFill.EnvKeys = {
    geminiApiKeys: ['AIzaSyEnvironmentKey1234567890abcdef'],
    openrouterApiKeys: []
  };
  storedKeys = { geminiApiKeys: ['AIzaSyStoredKey1234567890abcdef'] };
  let environmentGeminiUrl = '';
  global.fetch = async (url) => {
    environmentGeminiUrl = url;
    return geminiResponse('Environment Gemini answer');
  };
  const environmentGeminiText = await llm.fetchLLMCompletion({ userPrompt: 'Test' });
  assert.strictEqual(environmentGeminiText, 'Environment Gemini answer');
  assert.ok(environmentGeminiUrl.includes('AIzaSyEnvironmentKey1234567890abcdef'));
  console.log('  ✓ Environment Gemini keys take priority over extension storage');

  global.JobFill.EnvKeys = { geminiApiKeys: [], openrouterApiKeys: [] };
  storedKeys = { geminiApiKeys: ['AIzaSyUserCustomKey1234567890abcdef'] };
  let geminiRequests = [];
  global.fetch = async (url) => {
    geminiRequests.push(url);
    return geminiResponse('Gemini answer');
  };
  const geminiText = await llm.fetchLLMCompletion({ userPrompt: 'Test' });
  assert.strictEqual(geminiText, 'Gemini answer');
  assert.ok(geminiRequests[0].includes('/gemini-3.5-flash-lite:generateContent'));
  assert.strictEqual(geminiRequests.length, 1, 'Should stop after the first successful Gemini model');
  console.log('  ✓ Gemini requests use the current primary model');

  geminiRequests = [];
  global.fetch = async (url) => {
    geminiRequests.push(url);
    if (url.includes('/gemini-3.5-flash-lite:')) return errorResponse(404, 'model unavailable');
    return geminiResponse('Fallback answer');
  };
  const fallbackText = await llm.fetchLLMCompletion({ userPrompt: 'Test' });
  assert.strictEqual(fallbackText, 'Fallback answer');
  assert.strictEqual(geminiRequests.length, 2, 'Should try the next supported Gemini model after a model error');
  console.log('  ✓ Gemini falls back to the next current model');

  storedKeys = {};
  global.fetch = async () => {
    throw new Error('Should not call a provider without a configured key');
  };
  await assert.rejects(
    llm.fetchLLMCompletion({ userPrompt: 'Test' }),
    /Add a Gemini or OpenRouter API key/
  );
  console.log('  ✓ Missing API keys produce a clear setup error');

  const customOpenRouterKey = 'sk-or-v1-user-custom-key-1234567890abcdef';
  const environmentOpenRouterKey = 'sk-or-v1-environment-key-1234567890abcdef';
  global.JobFill.EnvKeys = {
    geminiApiKeys: [],
    openrouterApiKeys: [environmentOpenRouterKey]
  };
  storedKeys = { openrouterApiKeys: [customOpenRouterKey] };
  let openRouterRequest;
  global.fetch = async (url, options) => {
    assert.strictEqual(url, 'https://openrouter.ai/api/v1/chat/completions');
    openRouterRequest = options;
    return {
      ok: true,
      status: 200,
      json: async () => ({ choices: [{ message: { content: 'OpenRouter answer' } }] })
    };
  };
  const openRouterText = await llm.fetchLLMCompletion({ userPrompt: 'Test' });
  assert.strictEqual(openRouterText, 'OpenRouter answer');
  assert.strictEqual(openRouterRequest.headers.Authorization, `Bearer ${environmentOpenRouterKey}`);
  assert.strictEqual(JSON.parse(openRouterRequest.body).model, 'openrouter/free');
  console.log('  ✓ Environment OpenRouter keys take priority over extension storage');

  global.JobFill.EnvKeys = { geminiApiKeys: [], openrouterApiKeys: [] };
  storedKeys = { openrouterApiKeys: [customOpenRouterKey] };
  let openRouterAttempts = 0;
  global.fetch = async () => {
    openRouterAttempts++;
    if (openRouterAttempts === 1) return errorResponse(503, 'temporarily unavailable');
    return {
      ok: true,
      status: 200,
      json: async () => ({ choices: [{ message: { content: 'Retried answer' } }] })
    };
  };
  const retriedText = await llm.fetchLLMCompletion({ userPrompt: 'Test' });
  assert.strictEqual(retriedText, 'Retried answer');
  assert.strictEqual(openRouterAttempts, 2, 'Should retry a temporary provider failure once');
  console.log('  ✓ Temporary OpenRouter failures are retried once');

  global.fetch = async () => errorResponse(401, 'unauthorized');
  await assert.rejects(
    llm.fetchLLMCompletion({ userPrompt: 'Test' }),
    /Invalid OpenRouter API key/
  );
  console.log('  ✓ Invalid OpenRouter keys report the actionable provider error');

  console.log('\n🎉 ALL LLM CLIENT TESTS PASSED! 🚀');
}

runTests()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => {
    global.fetch = originalFetch;
  });
