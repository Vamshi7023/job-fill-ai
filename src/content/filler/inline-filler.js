// JobFill AI — Inline Field Quick-Fill Buttons
(function () {
  require('../../shared/utils/utils.js');
  require('../detection/field-scanner.js');
  require('../detection/label-detector.js');
  require('./direct-filler.js');
  require('./dom-filler.js');
  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : self);
  root.JobFill = root.JobFill || {};

  const utils = root.JobFill.Utils || {};
  let isEnabled = true;
  let overlayHost = null;
  let overlayShadow = null;
  const activeButtons = new Map(); // el -> btnElement
  let animationFrameId = null;

  function ensureOverlayHost() {
    if (overlayHost && overlayHost.isConnected) return overlayHost;
    overlayHost = document.createElement('div');
    overlayHost.id = 'jobfill-inline-host';
    overlayHost.style.position = 'absolute';
    overlayHost.style.top = '0px';
    overlayHost.style.left = '0px';
    overlayHost.style.width = '100%';
    overlayHost.style.height = '100%';
    overlayHost.style.pointerEvents = 'none';
    overlayHost.style.zIndex = '2147483646'; // just under main floating widget
    overlayShadow = overlayHost.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = `
      * { box-sizing: border-box; margin: 0; padding: 0; }
      .jf-inline-btn {
        position: absolute;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: #101826;
        border: 1px solid #24324a;
        color: #34d399;
        font-size: 11px;
        font-weight: bold;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.45);
        transition: transform 0.15s ease, opacity 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
        user-select: none;
        pointer-events: auto;
        opacity: 0.6;
        z-index: 10000;
      }
      .jf-inline-btn:hover, .jf-inline-btn.focused {
        opacity: 1;
        transform: scale(1.14);
        border-color: #34d399;
        box-shadow: 0 0 10px rgba(52, 211, 153, 0.5);
      }
      .jf-inline-btn.loading {
        animation: jfSpin 1s infinite linear;
        opacity: 1;
        border-color: #34d399;
      }
      .jf-inline-btn.success {
        background: #05261c;
        border-color: #34d399;
        color: #34d399;
        opacity: 1;
        transform: scale(1.15);
      }
      @keyframes jfSpin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `;
    overlayShadow.appendChild(style);
    document.documentElement.appendChild(overlayHost);
    return overlayHost;
  }

  function removeOverlayHost() {
    activeButtons.clear();
    if (overlayHost && overlayHost.parentElement) {
      overlayHost.parentElement.removeChild(overlayHost);
      overlayHost = null;
      overlayShadow = null;
    }
  }

  function updateButtonPosition(el, btn) {
    if (!el.isConnected || !utils.isVisible(el)) {
      btn.style.display = 'none';
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width < 50 || rect.height < 18) {
      btn.style.display = 'none';
      return;
    }

    btn.style.display = 'flex';

    const isTextarea = el.tagName === 'TEXTAREA';
    const pageX = rect.left + window.scrollX;
    const pageY = rect.top + window.scrollY;

    const btnX = pageX + rect.width - 28;
    const btnY = isTextarea ? (pageY + 6) : (pageY + (rect.height - 22) / 2);

    btn.style.left = `${Math.round(btnX)}px`;
    btn.style.top = `${Math.round(btnY)}px`;
  }

  function scheduleReposition() {
    if (animationFrameId) return;
    animationFrameId = requestAnimationFrame(() => {
      animationFrameId = null;
      for (const [el, btn] of activeButtons.entries()) {
        updateButtonPosition(el, btn);
      }
    });
  }

  async function fillSingleField(el, btn) {
    const scanner = root.JobFill.FieldScanner;
    const directFiller = root.JobFill.DirectFiller;
    const domFiller = root.JobFill.DOMFiller;
    const detector = root.JobFill.LabelDetector;

    btn.classList.add('loading');
    btn.textContent = '⏳';

    try {
      const id = scanner.assignId(el, 0);
      const label = (detector.labelFor ? detector.labelFor(el) : '') || el.name || el.placeholder || 'Field';
      let tag = el.tagName.toLowerCase();
      const type = (el.type || 'text').toLowerCase();

      // Check if scanner already has rich metadata & options for this field
      const preparedState = root.JobFill.getPreparedState ? root.JobFill.getPreparedState() : null;
      const scannedField = preparedState?.lastScan?.fields?.find((f) => f.id === id);

      let options = scannedField?.options ? [...scannedField.options] : [];
      if (scannedField?.tag) tag = scannedField.tag;

      if (!options.length) {
        if (el.tagName === 'SELECT') {
          options = Array.from(el.options || []).map((o) => ({
            value: o.value,
            text: (o.text || o.textContent || o.value || '').trim()
          })).filter((o) => o.text && o.value);
        } else {
          // Check if parent question card has radio/checkbox choices
          const card = el.closest('[role="listitem"], [role="radiogroup"], [role="group"], fieldset, .geS5n, .Qr7Oae');
          if (card) {
            const utils = root.JobFill.Utils || {};
            const choiceEls = Array.from(card.querySelectorAll('[role="radio"], [role="checkbox"], input[type="radio"], input[type="checkbox"]'));
            if (choiceEls.length) {
              options = choiceEls.map((c) => {
                const text = (utils.getChoiceOptionText ? utils.getChoiceOptionText(c) : '') || (c.value || c.innerText || '').trim();
                return { value: text, text };
              }).filter((o) => o.text);
              if (card.querySelector('[role="radio"], input[type="radio"]')) tag = 'radio-group';
              else if (card.querySelector('[role="checkbox"], input[type="checkbox"]')) tag = 'checkbox-group';
            }
          }
        }
      }

      const field = {
        id,
        label,
        tag,
        type,
        placeholder: el.placeholder || '',
        options: options.length ? options : undefined
      };

      // 1. Check if prepared state already has value
      let targetValue = null;

      if (preparedState && preparedState.allValues) {
        const found = preparedState.allValues.find((v) => v.id === id);
        if (found && found.value) {
          targetValue = found.value;
        }
      }

      // 2. Try direct fill from stored profile
      const stored = await chrome.storage.local.get(['personalDetails', 'structuredProfile', 'resumeText']);
      const personalDetails = stored.personalDetails || {};
      const structuredProfile = stored.structuredProfile || { experiences: [], education: [] };

      if (!targetValue) {
        const direct = directFiller.tryDirectFill(field, personalDetails, structuredProfile);
        if (direct && direct.value) {
          targetValue = direct.value;
        }
      }

      // 3. Fallback: Ask AI for this specific field
      if (!targetValue && stored.resumeText) {
        let fullResumeText = stored.resumeText;
        const detailsList = [];
        for (const [k, v] of Object.entries(personalDetails)) {
          if (v && typeof v === 'string') detailsList.push(`${k}: ${v}`);
        }
        if (detailsList.length) fullResumeText += '\n\nPERSONAL DETAILS:\n' + detailsList.join('\n');

        const aiResponse = await new Promise((resolve) => {
          chrome.runtime.sendMessage({
            type: 'JOBFILL_GET_VALUES',
            resumeText: fullResumeText,
            fields: [field],
            pageContext: { title: document.title, url: location.href },
            structuredProfile
          }, resolve);
        });

        if (aiResponse && aiResponse.values && aiResponse.values.length > 0) {
          targetValue = aiResponse.values[0].value;
        }
      }

      if (targetValue) {
        if (options.length || tag === 'radio-group' || tag === 'checkbox-group' || el.tagName === 'SELECT') {
          domFiller.applyValues([{ id, value: targetValue, label: field.label }], null);
        }
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          domFiller.setNativeValue(el, String(targetValue));
        }
        btn.classList.remove('loading');
        btn.classList.add('success');
        btn.textContent = '✅';

        // Flash input field with emerald border & shadow
        const originalBorder = el.style.borderColor;
        const originalBoxShadow = el.style.boxShadow;
        el.style.transition = 'border-color 0.25s, box-shadow 0.25s';
        el.style.borderColor = '#34d399';
        el.style.boxShadow = '0 0 10px rgba(52, 211, 153, 0.45)';

        setTimeout(() => {
          el.style.borderColor = originalBorder;
          el.style.boxShadow = originalBoxShadow;
          btn.classList.remove('success');
          btn.textContent = '⚡';
        }, 2200);
      } else {
        btn.classList.remove('loading');
        btn.textContent = '❓';
        setTimeout(() => {
          btn.textContent = '⚡';
        }, 2000);
      }
    } catch (err) {
      console.error('JobFill AI: Error filling single field:', err);
      btn.classList.remove('loading');
      btn.textContent = '❌';
      setTimeout(() => {
        btn.textContent = '⚡';
      }, 2000);
    }
  }

  function attachButtonToField(el) {
    if (activeButtons.has(el)) return;
    ensureOverlayHost();

    const btn = document.createElement('button');
    btn.className = 'jf-inline-btn';
    btn.type = 'button';
    btn.textContent = '⚡';
    btn.title = 'JobFill: Fill this field (⚡)';

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      fillSingleField(el, btn);
    });

    el.addEventListener('focus', () => btn.classList.add('focused'));
    el.addEventListener('blur', () => btn.classList.remove('focused'));

    activeButtons.set(el, btn);
    overlayShadow.appendChild(btn);
    updateButtonPosition(el, btn);
  }

  function isFillableInputElement(el) {
    if (!el || el.disabled || el.readOnly) return false;
    const tag = el.tagName.toLowerCase();
    if (tag === 'textarea') return true;
    if (tag === 'input') {
      const type = (el.type || 'text').toLowerCase();
      return ['text', 'email', 'tel', 'url', 'number', 'date', 'search'].includes(type);
    }
    return false;
  }

  async function refreshInlineButtons() {
    if (!isEnabled) {
      removeOverlayHost();
      return;
    }

    const { showInlineButtons } = await chrome.storage.local.get('showInlineButtons');
    if (showInlineButtons === false) {
      removeOverlayHost();
      return;
    }

    // Clean up dead nodes
    for (const [el, btn] of activeButtons.entries()) {
      if (!el.isConnected) {
        btn.remove();
        activeButtons.delete(el);
      }
    }

    // Discover fillable fields
    const candidates = Array.from(document.querySelectorAll('input, textarea')).filter(isFillableInputElement);
    for (const el of candidates) {
      if (utils.isVisible(el)) {
        attachButtonToField(el);
      }
    }

    scheduleReposition();
  }

  function initListeners() {
    window.addEventListener('scroll', scheduleReposition, { passive: true, capture: true });
    window.addEventListener('resize', scheduleReposition, { passive: true });
  }

  initListeners();

  async function toggle(enabled) {
    isEnabled = enabled;
    if (enabled) {
      await refreshInlineButtons();
    } else {
      removeOverlayHost();
    }
  }

  root.JobFill.InlineFiller = {
    refresh: refreshInlineButtons,
    toggle,
    isEnabled: () => isEnabled
  };
})();

module.exports = globalThis.JobFill.InlineFiller;

