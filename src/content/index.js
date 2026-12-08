// JobFill AI — Content Script Orchestrator Entry Point
require('../shared/utils/utils.js');
require('../shared/constants/rules.js');
require('./detection/label-detector.js');
require('./detection/field-scanner.js');
require('./filler/direct-filler.js');
require('./filler/dom-filler.js');
require('./widgets/floating-widget.js');
require('./filler/inline-filler.js');

(function () {
  if (window.__jobfillInjected) return;
  window.__jobfillInjected = true;

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.JobFill = root.JobFill || {};

  const scanner = root.JobFill.FieldScanner;
  const directFiller = root.JobFill.DirectFiller;
  const domFiller = root.JobFill.DOMFiller;
  const widget = root.JobFill.Widget;
  const inlineFiller = root.JobFill.InlineFiller;

  let pagePreparedState = {
    status: 'idle', // 'idle' | 'preparing' | 'ready' | 'filled'
    fieldsCount: 0,
    directCount: 0,
    aiCount: 0,
    directValues: [],
    aiValues: [],
    allValues: [],
    resumeFile: null,
    lastScan: null,
    scanHash: ''
  };

  root.JobFill.getPreparedState = () => pagePreparedState;

  let isFillInProgress = false;

  // ─── Message Listener ─────────────────────────────────────────────────────
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'JOBFILL_GET_PREPARED_STATE') {
      sendResponse(pagePreparedState);
      return true;
    }

    if (message.type === 'JOBFILL_APPLY_PREPARED') {
      triggerInstantFill().then(sendResponse);
      return true;
    }

    if (message.type === 'JOBFILL_TRIGGER_INSTANT_FILL') {
      triggerInstantFill().then(sendResponse);
      return true;
    }

    if (message.type === 'JOBFILL_FILL_ALL') {
      executeFullFormFill(message).then(sendResponse);
      return true;
    }

    if (message.type === 'JOBFILL_SCAN') {
      sendResponse(scanner.scanFields());
      return true;
    }

    if (message.type === 'JOBFILL_APPLY') {
      const res = domFiller.applyValues(message.values || [], message.resumeFile || null);
      if (widget) widget.updateFloatingWidgetFilled(res.filledCount);
      sendResponse(res);
      return true;
    }

    if (message.type === 'JOBFILL_EXPAND_SECTIONS') {
      domFiller.expandSections(message.experienceCount || 0, message.educationCount || 0)
        .then(sendResponse)
        .catch((err) => sendResponse({ error: err.message }));
      return true;
    }

    if (message.type === 'JOBFILL_TOGGLE_FLOATING_BTN') {
      if (widget) {
        if (message.enabled) {
          widget.resetDismissed();
          widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
        } else {
          widget.removeFloatingWidget();
        }
      }
      sendResponse({ ok: true });
      return true;
    }

    if (message.type === 'JOBFILL_TOGGLE_INLINE_BTNS') {
      if (inlineFiller) {
        inlineFiller.toggle(message.enabled);
      }
      sendResponse({ ok: true });
      return true;
    }
  });

  // ─── Proactive Auto-Prepare Form on Page Load ──────────────────────────────
  async function autoPreparePage() {
    if (isFillInProgress) return;
    try {
      // 100% passive scanning — never clicks or dispatches events on page load
      const scan = scanner.scanFields();
      if (!scan.fields.length) {
        if (widget) widget.removeFloatingWidget();
        pagePreparedState.status = 'idle';
        return;
      }

      // Also refresh inline quick-fill buttons for discovered fields
      if (inlineFiller) {
        inlineFiller.refresh();
      }

      const emptyFields = scan.fields.filter(scanner.isFieldEmpty);
      const totalCount = scan.fields.length;
      const unfilledCount = emptyFields.length;
      const filledCount = totalCount - unfilledCount;

      if (unfilledCount === 0 && totalCount > 0) {
        pagePreparedState.status = 'filled';
        pagePreparedState.fieldsCount = totalCount;
        pagePreparedState.unfilledCount = 0;
        pagePreparedState.filledCount = totalCount;
        if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
        return;
      }

      if (pagePreparedState.status === 'filled' && unfilledCount === 0) {
        if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
        return;
      }

      const currentHash = scan.fields.map((f) => f.id + f.label).join('|') + `::empty=${unfilledCount}`;
      if (pagePreparedState.scanHash === currentHash && (pagePreparedState.status === 'ready' || pagePreparedState.status === 'filled')) {
        if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
        return;
      }

      pagePreparedState.scanHash = currentHash;
      pagePreparedState.lastScan = scan;
      pagePreparedState.fieldsCount = totalCount;
      pagePreparedState.unfilledCount = unfilledCount;
      pagePreparedState.filledCount = filledCount;

      const stored = await chrome.storage.local.get([
        'personalDetails',
        'structuredProfile',
        'resumeText',
        'resumeFile',
        'showFloatingBtn'
      ]);

      const personalDetails = stored.personalDetails || {};
      root.JobFill.personalDetails = personalDetails;
      const structuredProfile = stored.structuredProfile || { experiences: [], education: [] };
      const resumeText = (stored.resumeText || '').trim();
      const resumeFile = stored.resumeFile || null;
      pagePreparedState.resumeFile = resumeFile;

      const directValues = [];
      const aiFields = [];

      for (const field of scan.fields) {
        const direct = directFiller.tryDirectFill(field, personalDetails, structuredProfile);
        if (direct) {
          directValues.push(direct);
        } else {
          aiFields.push(field);
        }
      }

      pagePreparedState.directValues = directValues;
      pagePreparedState.directCount = directValues.length;
      pagePreparedState.aiCount = aiFields.length;

      if (aiFields.length === 0) {
        pagePreparedState.allValues = directValues;
        pagePreparedState.status = 'ready';
        if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
        return;
      }

      pagePreparedState.allValues = [...directValues];
      pagePreparedState.status = 'preparing';
      if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);

      if (!resumeText) {
        pagePreparedState.status = 'ready';
        if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
        return;
      }

      let fullResumeText = resumeText;
      const detailsList = [];
      for (const [k, v] of Object.entries(personalDetails)) {
        if (v && typeof v === 'string') detailsList.push(`${k}: ${v}`);
      }
      if (detailsList.length) {
        fullResumeText += '\n\nPERSONAL DETAILS:\n' + detailsList.join('\n');
      }

      chrome.runtime.sendMessage({
        type: 'JOBFILL_PRECOMPUTE',
        resumeText: fullResumeText,
        fields: aiFields,
        pageContext: { title: scan.pageTitle, url: scan.pageUrl },
        structuredProfile
      }, (response) => {
        if (chrome.runtime.lastError || !response || response.error) {
          pagePreparedState.status = 'ready';
          if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
          return;
        }

        const aiValues = response.values || [];
        pagePreparedState.aiValues = aiValues;
        pagePreparedState.allValues = [...directValues, ...aiValues];

        const remainingEmpty = scan.fields.filter(scanner.isFieldEmpty);
        if (remainingEmpty.length === 0 && scan.fields.length > 0) {
          pagePreparedState.status = 'filled';
        } else {
          pagePreparedState.status = 'ready';
        }
        if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
      });

    } catch (err) {
      console.error('JobFill AI: autoPreparePage error:', err);
    }
  }

  // ─── Full Form Fill with 1-by-1 AI Queuing ───────────────────────────────
  async function executeFullFormFill(message = {}) {
    if (isFillInProgress) return { filledCount: 0, directFilled: 0, aiFilled: 0, needsReview: [] };
    isFillInProgress = true;
    if (widget) widget.updateFloatingWidgetFilling();

    try {
      const stored = await chrome.storage.local.get([
        'personalDetails',
        'structuredProfile',
        'resumeText',
        'resumeFile'
      ]);
      const personalDetails = message.personalDetails || stored.personalDetails || {};
      const structuredProfile = message.structuredProfile || stored.structuredProfile || {};
      const resumeText = (message.resumeText || stored.resumeText || '').trim();
      const resumeFile = message.resumeFile || stored.resumeFile || null;

      // Expand repeated sections if profile has multiple entries
      if (structuredProfile.experiences?.length || structuredProfile.education?.length) {
        await domFiller.expandSections(structuredProfile.experiences?.length || 0, structuredProfile.education?.length || 0);
      }

      // 1. Scan fields
      const scan = scanner.scanFields();
      if (!scan.fields || !scan.fields.length) {
        return { filledCount: 0, directFilled: 0, aiFilled: 0, error: 'No fillable fields found on this page.' };
      }

      // 2. Direct Fill pass
      const directValues = [];
      const aiQueue = [];

      for (const field of scan.fields) {
        const directResult = directFiller.tryDirectFill(field, personalDetails, structuredProfile);
        if (directResult && directResult.value) {
          directValues.push(directResult);
        } else {
          aiQueue.push(field);
        }
      }

      let directFilled = 0;
      if (directValues.length > 0) {
        const directRes = await Promise.resolve(domFiller.applyValues(directValues, resumeFile));
        directFilled = directRes ? directRes.filledCount : directValues.length;
      }

      // 3. AI Queuing pass (one field at a time, exactly like single field lightning button)
      let aiFilled = 0;
      let aiError = null;

      if (aiQueue.length > 0 && resumeText) {
        let fullResumeText = resumeText;
        const detailsList = [];
        for (const [k, v] of Object.entries(personalDetails)) {
          if (v && typeof v === 'string') detailsList.push(`${k}: ${v}`);
        }
        if (detailsList.length) fullResumeText += '\n\nPERSONAL DETAILS:\n' + detailsList.join('\n');

        for (const field of aiQueue) {
          try {
            const aiResponse = await new Promise((resolve) => {
              chrome.runtime.sendMessage({
                type: 'JOBFILL_GET_VALUES',
                resumeText: fullResumeText,
                fields: [field],
                pageContext: { title: scan.pageTitle, url: scan.pageUrl },
                structuredProfile
              }, resolve);
            });

            if (aiResponse && aiResponse.values && aiResponse.values.length > 0) {
              const applyRes = await Promise.resolve(domFiller.applyValues(aiResponse.values, resumeFile));
              if (applyRes && applyRes.filledCount > 0) {
                aiFilled++;
              }
            } else if (aiResponse && aiResponse.error) {
              aiError = aiResponse.error;
            }
          } catch (fieldErr) {
            console.warn(`JobFill AI: Error processing field "${field.label}":`, fieldErr);
            aiError = fieldErr.message;
          }
        }
      }

      const totalFilled = directFilled + aiFilled;
      pagePreparedState.status = 'filled';
      pagePreparedState.unfilledCount = 0;
      if (widget) widget.updateFloatingWidgetFilled(totalFilled);
      return {
        filledCount: totalFilled,
        directFilled,
        aiFilled,
        aiError
      };
    } catch (err) {
      console.error('JobFill AI: executeFullFormFill error:', err);
      if (widget) widget.updateFloatingWidgetError(err.message);
      return { filledCount: 0, error: err.message };
    } finally {
      setTimeout(() => {
        isFillInProgress = false;
      }, 1000);
    }
  }

  // ─── Instant Fill Trigger ──────────────────────────────────────────────────
  async function triggerInstantFill() {
    if (isFillInProgress) return { filledCount: 0, needsReview: [] };
    isFillInProgress = true;
    if (widget) widget.updateFloatingWidgetFilling();

    try {
      const stored = await chrome.storage.local.get(['resumeFile', 'personalDetails']);
      if (stored.personalDetails) root.JobFill.personalDetails = stored.personalDetails;
      const resumeFile = stored.resumeFile || pagePreparedState.resumeFile || null;

      const structuredProfile = (await chrome.storage.local.get('structuredProfile')).structuredProfile || {};
      if (structuredProfile.experiences?.length || structuredProfile.education?.length) {
        await domFiller.expandSections(structuredProfile.experiences?.length || 0, structuredProfile.education?.length || 0);
      }

      const valuesToApply = pagePreparedState.allValues.length > 0 ? pagePreparedState.allValues : pagePreparedState.directValues;
      // applyValues may return a Promise when custom dropdowns are present — always await it
      const res = await Promise.resolve(domFiller.applyValues(valuesToApply, resumeFile));
      pagePreparedState.status = 'filled';
      pagePreparedState.unfilledCount = 0;
      if (widget) widget.updateFloatingWidgetFilled(res.filledCount);
      return res;
    } catch (err) {
      console.error('JobFill AI instant fill error:', err);
      if (widget) widget.updateFloatingWidgetError(err.message);
      return { filledCount: 0, error: err.message };
    } finally {
      setTimeout(() => {
        isFillInProgress = false;
      }, 1200);
    }
  }

  // ─── Mutation Observer for Dynamic / SPA Forms ──────────────────────────────
  let debounceTimer = null;
  const observer = new MutationObserver((mutations) => {
    if (isFillInProgress) return;

    let hasRelevantFormChange = false;
    const floatingHost = widget?.getHost ? widget.getHost() : null;

    for (const m of mutations) {
      if (floatingHost && (m.target === floatingHost || floatingHost.contains(m.target))) {
        continue;
      }
      for (const node of m.addedNodes) {
        if (node.nodeType === 1) {
          if (node.id === 'jobfill-floating-host' || node.id === 'jobfill-inline-host' ||
              node.closest?.('#jobfill-floating-host') || node.closest?.('#jobfill-inline-host')) {
            continue;
          }
          if (node.matches?.('input, select, textarea, [role="radiogroup"]') ||
              node.querySelector?.('input, select, textarea, [role="radiogroup"]')) {
            hasRelevantFormChange = true;
            break;
          }
        }
      }
      if (hasRelevantFormChange) break;
    }

    if (hasRelevantFormChange) {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        autoPreparePage();
      }, 900);
    }
  });

  observer.observe(document.body || document.documentElement, {
    childList: true,
    subtree: true
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(autoPreparePage, 400);
    });
  } else {
    setTimeout(autoPreparePage, 400);
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (changes.personalDetails || changes.structuredProfile || changes.resumeText || changes.showFloatingBtn || changes.showInlineButtons)) {
      if (changes.showInlineButtons && inlineFiller) {
        inlineFiller.toggle(changes.showInlineButtons.newValue !== false);
      }
      pagePreparedState.scanHash = '';
      autoPreparePage();
    }
  });
})();

module.exports = globalThis.JobFill;