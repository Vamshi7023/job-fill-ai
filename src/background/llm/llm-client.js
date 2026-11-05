// JobFill AI — LLM Client (Gemini & OpenRouter APIs)
(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : self);
  root.JobFill = root.JobFill || {};

  const GEMINI_MODELS = [
    'gemini-3.5-flash-lite',
    'gemini-3.8-flash',
    'gemini-3.5-flash'
  ];
  let currentGeminiModelIndex = 0;

  const API_KEYS = [
    'AQ.Ab8RN6L42xOe_EJtiyW-83iaa2rDnGr5sCLdR3LP7NdXtYlTFg',
    'AQ.Ab8RN6JVRFXY2DH-Rg48gInLj9ufL4KI9kO_3YXSkoUPZ5ZrEQ',
    'AQ.Ab8RN6K8EqAyM4BYfo9vDYhjM424jxRmQI0J1WXLL0h16pjDGg',
    'AQ.Ab8RN6Ldst--wwTR-Glf5J-7d8G2y3mx4zp4BwihV8IfCe_s9A',
    'AQ.Ab8RN6JJsjla_8GJ1LMoD00O4qSKKH6S8qcjV1FqhDjvRlgarw'
  ];
  let currentApiKeyIndex = 0;

  const OPENROUTER_API_KEYS = [
    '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'
  ];
  let currentOpenRouterApiKeyIndex = 0;

  const OPENROUTER_MODELS = [
    'google/gemini-2.5-flash-lite',
    'openai/gpt-4o-mini',
    'qwen/qwen-2.5-7b-instruct',
    'openrouter/free',
    'google/gemini-2.5-flash'
  ];
  let currentOpenRouterModelIndex = 0;

  let preferredProvider = 'gemini';
  const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

  async function fetchLLMCompletion({ systemInstruction, userPrompt, maxOutputTokens = 2500 }) {
    let lastError = null;

    async function tryGemini() {
      let allGeminiKeys = [...API_KEYS];
      try {
        const stored = await chrome.storage.local.get('geminiApiKeys');
        if (stored.geminiApiKeys && Array.isArray(stored.geminiApiKeys)) {
          const storedKeys = stored.geminiApiKeys.filter((k) => typeof k === 'string' && k.trim().length > 0);
          storedKeys.forEach((k) => { if (!allGeminiKeys.includes(k)) allGeminiKeys.push(k); });
        }
      } catch (e) {
        // Storage access fallback
      }

      const validGeminiKeys = allGeminiKeys.filter((k) => typeof k === 'string' && (k.trim().startsWith('AIzaSy') || k.trim().startsWith('AQ.') || k.trim().length >= 20));
      if (!validGeminiKeys.length) return null;

      const totalAttempts = GEMINI_MODELS.length * validGeminiKeys.length;
      for (let attempt = 0; attempt < totalAttempts; attempt++) {
        const modelIdx = (currentGeminiModelIndex + Math.floor(attempt / validGeminiKeys.length)) % GEMINI_MODELS.length;
        const keyIdx = (currentApiKeyIndex + attempt) % validGeminiKeys.length;
        const model = GEMINI_MODELS[modelIdx];
        const apiKey = validGeminiKeys[keyIdx];
        const url = `${API_BASE}/${model}:generateContent?key=${apiKey}`;

        const body = {
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { maxOutputTokens: Math.min(maxOutputTokens || 2500, 4000) }
        };
        if (systemInstruction) {
          body.system_instruction = { parts: [{ text: systemInstruction }] };
        }

        try {
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
          });

          if (!res.ok) {
            const text = await res.text().catch(() => '');
            lastError = new Error(`Gemini ${model} API error (${res.status}): ${text.slice(0, 200)}`);
            continue;
          }

          const data = await res.json();
          const candidate = data.candidates && data.candidates[0];
          const textPart = candidate && candidate.content && candidate.content.parts && candidate.content.parts.find((p) => p.text);
          if (!textPart || !textPart.text) {
            continue;
          }

          currentGeminiModelIndex = modelIdx;
          currentApiKeyIndex = keyIdx;
          preferredProvider = 'gemini';
          return textPart.text;
        } catch (err) {
          lastError = err;
        }
      }
      return null;
    }

    async function tryOpenRouter() {
      let openRouterKeys = OPENROUTER_API_KEYS.filter((k) => typeof k === 'string' && k.trim().length > 0);
      try {
        const stored = await chrome.storage.local.get('openrouterApiKeys');
        if (stored.openrouterApiKeys && Array.isArray(stored.openrouterApiKeys)) {
          const storedKeys = stored.openrouterApiKeys.filter((k) => typeof k === 'string' && k.trim().length > 0);
          openRouterKeys = [...openRouterKeys, ...storedKeys];
        }
      } catch (e) {
        // Storage access fallback
      }

      if (!openRouterKeys.length) return null;

      const requestedTokens = Math.min(maxOutputTokens || 2000, 2000);
      const totalAttempts = OPENROUTER_MODELS.length * openRouterKeys.length;
      for (let attempt = 0; attempt < totalAttempts; attempt++) {
        const modelIdx = (currentOpenRouterModelIndex + attempt) % OPENROUTER_MODELS.length;
        const keyIdx = (currentOpenRouterApiKeyIndex + Math.floor(attempt / OPENROUTER_MODELS.length)) % openRouterKeys.length;
        const model = OPENROUTER_MODELS[modelIdx];
        const apiKey = openRouterKeys[keyIdx];
        const url = 'https://openrouter.ai/api/v1/chat/completions';

        const messages = [];
        if (systemInstruction) {
          messages.push({ role: 'system', content: systemInstruction });
        }
        messages.push({ role: 'user', content: userPrompt });

        try {
          const res = await fetch(url, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
              'HTTP-Referer': 'https://github.com/job-fill-ai',
              'X-Title': 'JobFill AI'
            },
            body: JSON.stringify({
              model: model,
              messages: messages,
              max_tokens: requestedTokens,
              temperature: 0.3
            })
          });

          if (!res.ok) {
            const text = await res.text().catch(() => '');

            // 402 credit recovery
            if (res.status === 402) {
              const affordMatch = text.match(/can only afford (\d+)/i);
              if (affordMatch) {
                const affordableTokens = Math.floor(parseInt(affordMatch[1], 10) * 0.95);
                if (affordableTokens >= 250) {
                  try {
                    const retryRes = await fetch(url, {
                      method: 'POST',
                      headers: {
                        'Authorization': `Bearer ${apiKey}`,
                        'Content-Type': 'application/json',
                        'HTTP-Referer': 'https://github.com/job-fill-ai',
                        'X-Title': 'JobFill AI'
                      },
                      body: JSON.stringify({
                        model: model,
                        messages: messages,
                        max_tokens: affordableTokens,
                        temperature: 0.3
                      })
                    });
                    if (retryRes.ok) {
                      const retryData = await retryRes.json();
                      const retryText = retryData.choices?.[0]?.message?.content;
                      if (retryText) {
                        currentOpenRouterModelIndex = modelIdx;
                        currentOpenRouterApiKeyIndex = keyIdx;
                        preferredProvider = 'openrouter';
                        return retryText;
                      }
                    }
                  } catch (retryErr) {
                    // Fall through
                  }
                }
              }
            }

            lastError = new Error(`OpenRouter ${model} error (${res.status}): ${text.slice(0, 160)}`);
            continue;
          }

          const data = await res.json();
          const text = data.choices?.[0]?.message?.content;
          if (!text) {
            lastError = new Error(`OpenRouter model ${model} returned empty content.`);
            continue;
          }

          currentOpenRouterModelIndex = modelIdx;
          currentOpenRouterApiKeyIndex = keyIdx;
          preferredProvider = 'openrouter';
          return text;
        } catch (err) {
          lastError = err;
        }
      }
      return null;
    }

    if (preferredProvider === 'gemini') {
      const geminiRes = await tryGemini();
      if (geminiRes) return geminiRes;
      const openRouterRes = await tryOpenRouter();
      if (openRouterRes) return openRouterRes;
    } else {
      const openRouterRes = await tryOpenRouter();
      if (openRouterRes) return openRouterRes;
      const geminiRes = await tryGemini();
      if (geminiRes) return geminiRes;
    }

    if (lastError) {
      const errMsg = lastError.message || String(lastError);
      if (errMsg.includes('402') || errMsg.includes('credits')) {
        throw new Error('OpenRouter credit limit reached. Please top up credits or use a Gemini API key.');
      }
      if (errMsg.includes('401') || errMsg.includes('User key not found')) {
        throw new Error('Invalid API key. Please check your Gemini or OpenRouter keys in settings.');
      }
      throw lastError;
    }

    throw new Error('All AI providers failed. Please check your network connection or API keys.');
  }

  root.JobFill.LLM = {
    fetchLLMCompletion,
    GEMINI_MODELS,
    OPENROUTER_MODELS
  };
})();

