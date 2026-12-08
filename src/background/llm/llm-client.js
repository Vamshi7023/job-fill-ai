// JobFill AI — LLM Client (Gemini & OpenRouter APIs)
(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : self);
  root.JobFill = root.JobFill || {};

  const GEMINI_MODELS = [
    'gemini-3.5-flash-lite',
    'gemini-3.8-flash'
  ];

  const OPENROUTER_MODELS = ['openrouter/free'];
  const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

  function normalizeKeys(candidates, isValid) {
    return [...new Set((candidates || [])
      .filter((key) => typeof key === 'string')
      .map((key) => key.trim())
      .filter((key) => key && isValid(key)))];
  }

  async function getGeminiKeys() {
    const envKeys = normalizeKeys(root.JobFill.EnvKeys?.geminiApiKeys, (key) => key.length >= 15);
    if (envKeys.length) return envKeys;

    try {
      const stored = await chrome.storage.local.get(['geminiApiKeys', 'geminiApiKey', 'apiKey']);
      const candidates = [];
      if (Array.isArray(stored.geminiApiKeys)) candidates.push(...stored.geminiApiKeys);
      else if (typeof stored.geminiApiKeys === 'string') candidates.push(...stored.geminiApiKeys.split('\n'));
      if (typeof stored.geminiApiKey === 'string') candidates.push(...stored.geminiApiKey.split('\n'));
      if (typeof stored.apiKey === 'string') candidates.push(...stored.apiKey.split('\n'));
      return normalizeKeys(
        candidates.map((key) => typeof key === 'string' ? key.replace(/['"\r\s]/g, '') : key),
        (key) => key.length >= 15
      );
    } catch (err) {
      console.error('JobFill AI: Could not read Gemini API keys from extension storage.', err);
      throw new Error('Could not read API keys. Please reload the extension and try again.');
    }
  }

  async function fetchLLMCompletion({ systemInstruction, userPrompt, maxOutputTokens = 2500 }) {
    let lastError = null;

    async function tryGemini(validGeminiKeys) {
      if (!validGeminiKeys || !validGeminiKeys.length) return null;

      console.log(`⚡ JobFill AI: Trying Gemini (${validGeminiKeys.length} key(s))...`);

      for (const apiKey of validGeminiKeys) {
        for (const model of GEMINI_MODELS) {
          const url = `${API_BASE}/${model}:generateContent?key=${apiKey}`;

          const body = {
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: { maxOutputTokens: Math.min(maxOutputTokens || 2500, 4000) }
          };
          if (systemInstruction) {
            body.system_instruction = { parts: [{ text: systemInstruction }] };
          }

          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 20000);

          try {
            const res = await fetch(url, {
              method: 'POST',
              signal: controller.signal,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(body)
            });

            if (!res.ok) {
              const text = await res.text().catch(() => '');
              console.warn(`JobFill AI: Gemini ${model} error (${res.status}): ${text.slice(0, 200)}`);
              if (text.includes('API_KEY_INVALID')) {
                lastError = new Error('Invalid Gemini API key. Please check your key in extension settings.');
              } else if (res.status === 429) {
                lastError = new Error('Gemini API quota or rate limit reached. Wait and retry, or use another API key.');
              } else if (res.status === 403) {
                lastError = new Error('Gemini API access denied. Check that the key is active and the Gemini API is enabled.');
              } else if (res.status === 404) {
                lastError = new Error(`Gemini model ${model} is unavailable for this API key.`);
              } else {
                lastError = new Error(`Gemini ${model} API error (${res.status}): ${text.slice(0, 150)}`);
              }
              if (text.includes('API_KEY_INVALID') || res.status === 403) break;
              continue;
            }

            const data = await res.json();
            const candidate = data.candidates && data.candidates[0];
            const textPart = candidate && candidate.content && candidate.content.parts && candidate.content.parts.find((p) => p.text);
            if (!textPart || !textPart.text) {
              lastError = new Error(`Gemini ${model} returned an empty response.`);
              continue;
            }

            console.log(`✅ JobFill AI: Generated successfully via Gemini (${model})!`);
            return textPart.text;
          } catch (err) {
            if (err.name === 'AbortError') {
              lastError = new Error(`Gemini ${model} request timed out.`);
            } else {
              lastError = err;
            }
            console.warn(`JobFill AI: Gemini ${model} request failed:`, lastError.message);
          } finally {
            clearTimeout(timeoutId);
          }
        }
      }
      return null;
    }

    async function tryOpenRouter() {
      let openRouterKeys = normalizeKeys(
        root.JobFill.EnvKeys?.openrouterApiKeys,
        (key) => key.startsWith('sk-or-')
      );
      if (!openRouterKeys.length) {
        const stored = await chrome.storage.local.get(['openrouterApiKeys', 'openrouterApiKey']);
        const savedKeys = Array.isArray(stored.openrouterApiKeys)
          ? stored.openrouterApiKeys
          : typeof stored.openrouterApiKeys === 'string'
            ? stored.openrouterApiKeys.split('\n')
            : [];
        if (typeof stored.openrouterApiKey === 'string') savedKeys.push(...stored.openrouterApiKey.split('\n'));
        openRouterKeys = normalizeKeys(savedKeys, (key) => key.startsWith('sk-or-'));
      }
      if (!openRouterKeys.length) {
        lastError = new Error('No OpenRouter API key is configured. Add a Gemini or OpenRouter API key in extension settings.');
        return null;
      }

      const requestedTokens = Math.min(maxOutputTokens || 1200, 1200);
      const url = 'https://openrouter.ai/api/v1/chat/completions';

      const messages = [];
      if (systemInstruction) messages.push({ role: 'system', content: systemInstruction });
      messages.push({ role: 'user', content: userPrompt });

      async function tryModel(model, apiKey) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 20000);
        try {
          const res = await fetch(url, {
            method: 'POST',
            signal: controller.signal,
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
              'HTTP-Referer': 'https://github.com/job-fill-ai',
              'X-Title': 'JobFill AI'
            },
            body: JSON.stringify({ model, messages, max_tokens: requestedTokens, temperature: 0.2 })
          });
          if (!res.ok) {
            const errText = await res.text().catch(() => '');
            const retryable = res.status === 429 || res.status >= 500;
            if (res.status === 402 || errText.toLowerCase().includes('credit') || errText.toLowerCase().includes('afford')) {
              lastError = new Error('OpenRouter credit limit reached. Use a valid Gemini API key or check your OpenRouter account.');
            } else if (res.status === 401) {
              lastError = new Error('Invalid OpenRouter API key. Please verify in settings.');
            } else if (res.status === 429) {
              lastError = new Error('OpenRouter free-model rate limit reached. Wait a few minutes or use a Gemini API key.');
            } else {
              lastError = new Error(`OpenRouter request failed (${res.status}): ${errText.slice(0, 180)}`);
            }
            return { text: null, retryable };
          }
          const data = await res.json();
          const choice = data.choices && data.choices[0];
          const text = choice?.message?.content || choice?.message?.reasoning;
          if (!text) {
            lastError = new Error('OpenRouter returned an empty response.');
            return { text: null, retryable: false };
          }
          return { text, retryable: false };
        } catch (err) {
          const retryable = err.name === 'AbortError' || err instanceof TypeError;
          lastError = err.name === 'AbortError'
            ? new Error(`OpenRouter request for ${model} timed out.`)
            : new Error(`OpenRouter request failed: ${err.message}`);
          return { text: null, retryable };
        } finally {
          clearTimeout(timeoutId);
        }
      }

      for (const apiKey of openRouterKeys.slice(0, 3)) {
        for (let attempt = 0; attempt < 2; attempt++) {
          const result = await tryModel(OPENROUTER_MODELS[0], apiKey);
          if (result.text) {
            console.log('✅ JobFill AI: Generated successfully via OpenRouter!');
            return result.text;
          }
          if (lastError?.message.includes('Invalid OpenRouter API key')) break;
          if (attempt === 0 && result.retryable) {
            await new Promise((resolve) => setTimeout(resolve, 1000));
          } else {
            break;
          }
        }
      }
      return null;
    }

    // Provider Routing:
    // If user has provided Gemini API keys, prioritize Gemini FIRST!
    const geminiKeys = await getGeminiKeys();
    if (geminiKeys.length > 0) {
      let geminiError = null;
      const geminiRes = await tryGemini(geminiKeys);
      if (geminiRes) return geminiRes;
      geminiError = lastError;

      // Gemini failed, try OpenRouter fallback
      console.warn('JobFill AI: Gemini failed, trying OpenRouter fallback...', geminiError);
      const openRouterRes = await tryOpenRouter();
      if (openRouterRes) return openRouterRes;

      if (geminiError) {
        const fallbackError = lastError;
        if (fallbackError) {
          throw new Error(`Gemini failed: ${geminiError.message || String(geminiError)} OpenRouter fallback failed: ${fallbackError.message}`);
        }
        throw new Error(`Gemini failed: ${geminiError.message || String(geminiError)}`);
      }
    } else {
      // No Gemini keys, try OpenRouter first
      const openRouterRes = await tryOpenRouter();
      if (openRouterRes) return openRouterRes;

      if (lastError) throw lastError;
    }

    throw new Error('Add a Gemini or OpenRouter API key in extension settings to use AI autofill.');
  }

  root.JobFill.LLM = {
    fetchLLMCompletion,
    GEMINI_MODELS,
    OPENROUTER_MODELS
  };
})();

module.exports = globalThis.JobFill.LLM;

