// JobFill AI — Content Script Field Scanner (100% Passive & Non-Intrusive)
(function () {
  require('../../shared/utils/utils.js');
  require('./label-detector.js');
  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : self);
  root.JobFill = root.JobFill || {};

  const FIELD_ID_ATTR = 'data-jobfill-id';
  let manualUploadElements = [];

  function isVisible(el) {
    const utils = root.JobFill.Utils || {};
    return utils.isVisible ? utils.isVisible(el) : true;
  }

  function assignId(el, counter) {
    let existingId = el.getAttribute(FIELD_ID_ATTR);
    if (existingId) return existingId;
    const clean = (el.id || el.name || el.placeholder || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24);
    const id = clean ? `jf-${clean}-${counter}` : `jf-field-${counter}`;
    el.setAttribute(FIELD_ID_ATTR, id);
    return id;
  }

  function isFieldEmpty(field) {
    if (!field) return true;
    if (field.tag === 'radio-group' || field.tag === 'checkbox-group') {
      const escapeId = (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(field.id) : field.id;
      const items = document.querySelectorAll(
        `input[data-jobfill-group="${escapeId}"], [role="radio"][data-jobfill-group="${escapeId}"], [role="checkbox"][data-jobfill-group="${escapeId}"]`
      );
      return !Array.from(items).some((r) => r.checked || r.getAttribute('aria-checked') === 'true');
    }

    // Custom dropdown / combobox
    if (field.tag === 'custom-select' || field.tag === 'combobox') {
      const escapeId = (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(field.id) : field.id;
      const trigger = document.querySelector(`[${FIELD_ID_ATTR}="${escapeId}"]`);
      if (!trigger) return true;
      const filledVal = trigger.getAttribute('data-jobfill-value');
      if (filledVal) return false;
      if (trigger.tagName === 'INPUT') {
        return !trigger.value || trigger.value.trim() === '';
      }
      const text = (trigger.innerText || trigger.textContent || '').trim();
      const placeholder = (field.placeholderText || '').trim();
      if (placeholder && text === placeholder) return true;
      if (!text || /^(select|choose|--|none|please select)/i.test(text)) return true;
      return false;
    }

    const escapeId = (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(field.id) : field.id;
    const el = document.querySelector(`[${FIELD_ID_ATTR}="${escapeId}"]`);
    if (!el) return true;

    if (el.type === 'checkbox') {
      return !el.checked;
    }
    if (el.tagName === 'SELECT') {
      return !el.value || el.value === '' || el.selectedIndex <= 0;
    }
    if (el.type === 'file') {
      return !el.files || el.files.length === 0;
    }
    return !el.value || el.value.trim() === '';
  }

  // ─── Passive Option Extraction (Read-Only — NEVER CLICKS) ────────────────────
  function extractPassiveOptions(el) {
    // 1. Native <select>
    if (el.tagName === 'SELECT') {
      return Array.from(el.options || [])
        .map((o) => ({ value: o.value, text: (o.textContent || '').trim() }))
        .filter((o) => o.text && !/^(?:select|choose|--|please select|\s*)$/i.test(o.text));
    }

    // 2. <input list="..."> (HTML5 datalist)
    if (el.list && el.list.options) {
      return Array.from(el.list.options)
        .map((o) => ({ value: o.value, text: (o.textContent || o.value || '').trim() }))
        .filter((o) => o.text && !/^(?:select|choose|--|please select|\s*)$/i.test(o.text));
    }

    // 3. aria-controls or aria-owns pointing to a static listbox in DOM
    const controlsId = el.getAttribute('aria-controls') || el.getAttribute('aria-owns');
    if (controlsId) {
      const panel = document.getElementById(controlsId);
      if (panel) {
        const optionEls = Array.from(panel.querySelectorAll('[role="option"], li[data-value], li[class*="option"]'));
        if (optionEls.length) {
          return optionEls
            .map((opt) => {
              const text = (opt.getAttribute('data-value') || opt.getAttribute('aria-label') || opt.textContent || '').trim();
              const value = opt.getAttribute('data-value') || opt.getAttribute('value') || text;
              return { value, text };
            })
            .filter((o) => o.text && !/^(?:select|choose|--|please select|\s*)$/i.test(o.text));
        }
      }
    }

    return [];
  }

  function scanFields() {
    const detector = root.JobFill.LabelDetector || {};
    const utils = root.JobFill.Utils || {};
    const nodes = Array.from(document.querySelectorAll('input, select, textarea, [role="radiogroup"], [role="group"], [role="listitem"]'));
    const fields = [];
    const radioGroupsSeen = new Set();
    const checkboxGroupsSeen = new Set();
    let counter = 0;

    manualUploadElements = [];
    const uploadButtonTexts = /^(add file|upload file|upload|choose file|select file|browse)$/i;
    const uploadCandidates = Array.from(document.querySelectorAll('[role="button"], button'));
    for (const btn of uploadCandidates) {
      if (!isVisible(btn)) continue;
      const text = (btn.innerText || '').trim();
      if (!uploadButtonTexts.test(text)) continue;
      const card = btn.closest('[role="listitem"], fieldset');
      if (!card) continue;
      const label = (detector.labelFromQuestionCard ? detector.labelFromQuestionCard(btn) : '') || 'File upload question';
      manualUploadElements.push({ el: btn, label });
    }

    for (const el of nodes) {
      // 1. Google Forms / WAI-ARIA Radio Groups
      if (el.getAttribute('role') === 'radiogroup') {
        const radios = Array.from(el.querySelectorAll('[role="radio"]')).filter((r) => isVisible(r));
        if (!radios.length) continue;
        const options = radios.map((r) => {
          const text = (utils.getChoiceOptionText ? utils.getChoiceOptionText(r) : '') || (r.value || r.innerText || '').trim();
          return { value: text, text: text };
        }).filter((o) => o.text);
        if (!options.length) continue;
        const groupCard = el.closest('[role="listitem"], fieldset, .geS5n, .Qr7Oae') || el;
        const headingEl = groupCard.querySelector(
          'legend, [role="heading"], [class*="M7eMe"], .M7eMe, [jsname="r3E8ec"], [class*="heading"], [class*="title"], [data-automation-id="questionTitle"]'
        );
        const questionLabel = headingEl ? (headingEl.innerText || headingEl.textContent || '').trim() : '';

        const id = assignId(el, counter++);
        radios.forEach((r) => r.setAttribute('data-jobfill-group', id));
        fields.push({
          id,
          tag: 'radio-group',
          label: questionLabel || (detector.labelFor ? detector.labelFor(el) : '') || el.getAttribute('aria-label') || (detector.findGroupLabel ? detector.findGroupLabel(radios) : '') || options.map((o) => o.text).join(' / '),
          options: options.map((o) => ({ value: o.value, text: o.text }))
        });
        continue;
      }

      // 2. Google Forms / WAI-ARIA Checkbox Groups (e.g. [role="group"] or [role="listitem"] containing checkboxes)
      if (el.getAttribute('role') === 'group' || (el.getAttribute('role') === 'listitem' && el.querySelector('[role="checkbox"]'))) {
        const checkboxes = Array.from(el.querySelectorAll('[role="checkbox"]')).filter((c) => isVisible(c));
        if (checkboxes.length) {
          const groupCard = el.closest('[role="listitem"], fieldset, .geS5n, .Qr7Oae') || el;
          if (checkboxGroupsSeen.has(groupCard)) continue;
          checkboxGroupsSeen.add(groupCard);

          const headingEl = groupCard.querySelector(
            'legend, [role="heading"], [class*="M7eMe"], .M7eMe, [jsname="r3E8ec"], [class*="heading"], [class*="title"], [data-automation-id="questionTitle"]'
          );
          const questionLabel = headingEl ? (headingEl.innerText || headingEl.textContent || '').trim() : '';

          const options = checkboxes.map((c) => {
            const optText = (utils.getChoiceOptionText ? utils.getChoiceOptionText(c) : '') || (c.value || c.innerText || '').trim();
            return { value: optText, text: optText };
          }).filter((o) => o.text);

          if (options.length) {
            const id = assignId(groupCard, counter++);
            checkboxes.forEach((c) => c.setAttribute('data-jobfill-group', id));
            fields.push({
              id,
              tag: 'checkbox-group',
              label: questionLabel || (detector.labelFor ? detector.labelFor(groupCard) : '') || options.map((o) => o.text).join(' / '),
              options
            });
            continue;
          }
        }
        // If it's just a generic container without checkboxes, don't treat as field
        if (el.getAttribute('role') === 'group' || el.getAttribute('role') === 'listitem') continue;
      }

      if (el.getAttribute('role') === 'listitem') continue;

      if (el.disabled || el.readOnly) continue;
      const type = (el.type || 'text').toLowerCase();
      if (['hidden', 'submit', 'button', 'reset', 'image'].includes(type)) continue;
      if (!isVisible(el)) {
        if (type !== 'file') continue;
      }

      if (type === 'radio') {
        const groupKey = el.name || el.id;
        if (radioGroupsSeen.has(groupKey)) continue;
        radioGroupsSeen.add(groupKey);
        const group = Array.from(document.querySelectorAll(`input[type="radio"][name="${CSS.escape(el.name)}"]`));
        const options = group.map((g) => ({ value: g.value, text: (detector.labelFor ? detector.labelFor(g) : '') || g.value }));
        const id = assignId(el, counter++);
        group.forEach((g) => g.setAttribute('data-jobfill-group', id));
        fields.push({
          id,
          tag: 'radio-group',
          label: (detector.findGroupLabel ? detector.findGroupLabel(group) : '') || options.map((o) => o.text).join(' / '),
          options
        });
        continue;
      }

      const id = assignId(el, counter++);

      if (type === 'checkbox') {
        // Try to group checkboxes by their parent question card
        // Google Forms / similar: multiple checkboxes share one question heading
        const cardSelectors = [
          '[role="listitem"]', 'fieldset', '[data-item-id]', '.geS5n', '.Qr7Oae',
          '[jsmodel]', '[class*="form-group"]', '[class*="questionItem"]'
        ];
        let groupCard = null;
        for (const sel of cardSelectors) {
          groupCard = el.closest(sel);
          if (groupCard) break;
        }

        if (groupCard) {
          // Use the card element as the group key to avoid re-processing
          if (checkboxGroupsSeen.has(groupCard)) continue;
          checkboxGroupsSeen.add(groupCard);

          // Collect all checkboxes within this card
          const groupCheckboxes = Array.from(groupCard.querySelectorAll('input[type="checkbox"]')).filter((c) => isVisible(c));
          if (!groupCheckboxes.length) continue;

          // Find the question label from heading/legend (bypass the <=2 input guard)
          const headingEl = groupCard.querySelector(
            'legend, [role="heading"], [class*="M7eMe"], .M7eMe, [jsname="r3E8ec"], [class*="heading"], [class*="title"], [data-automation-id="questionTitle"]'
          );
          const questionLabel = headingEl ? (headingEl.innerText || headingEl.textContent || '').trim() : '';

          const options = groupCheckboxes.map((c) => {
            const optLabel = (detector.labelFor ? detector.labelFor(c) : '') || c.value || c.name || '';
            return { value: optLabel, text: optLabel };
          });

          if (options.length && (questionLabel || options[0].text)) {
            const groupId = assignId(groupCard, counter++);
            groupCheckboxes.forEach((c) => c.setAttribute('data-jobfill-group', groupId));
            fields.push({
              id: groupId,
              tag: 'checkbox-group',
              label: questionLabel || options.map((o) => o.text).join(' / '),
              options
            });
            continue;
          }
        }

        // Fallback: individual checkbox with its own label
        fields.push({ id, tag: 'checkbox', label: (detector.labelFor ? detector.labelFor(el) : '') || el.name || 'checkbox' });
        continue;
      }

      if (el.tagName === 'SELECT') {
        const options = extractPassiveOptions(el);
        fields.push({ id, tag: 'select', label: detector.labelFor ? detector.labelFor(el) : '', options });
        continue;
      }

      if (type === 'file') {
        const fileLabel = (detector.labelFor ? detector.labelFor(el) : '') || el.getAttribute('aria-label') || el.name || el.id || 'Resume / CV File';
        fields.push({ id, tag: 'file', label: fileLabel });
        continue;
      }

      if (['text', 'email', 'tel', 'url', 'number', 'date', 'search'].includes(type) || el.tagName === 'TEXTAREA') {
        // Skip input fields that belong to a radio group or checkbox "Other:" specification option
        if (
          (el.closest && el.closest('[role="radio"], [role="checkbox"], [role="radiogroup"]')) ||
          (el.getAttribute && (el.getAttribute('aria-label') === 'Other response' || el.getAttribute('data-initial-value') === '__other_option__')) ||
          (el.classList?.contains && el.classList.contains('quantumWizTextinputPaperinputInput') && el.closest?.('.docssharedWizToggleLabeledContainer, [class*="Radio"], [class*="radio"]'))
        ) {
          continue;
        }

        const isCombobox = el.getAttribute('role') === 'combobox' ||
                           el.getAttribute('aria-haspopup') === 'listbox' ||
                           el.getAttribute('aria-autocomplete') === 'list' ||
                           Boolean(el.list);
        const options = extractPassiveOptions(el);

        fields.push({
          id,
          tag: el.tagName === 'TEXTAREA' ? 'textarea' : (isCombobox ? 'combobox' : 'input'),
          type,
          label: detector.labelFor ? detector.labelFor(el) : '',
          placeholder: el.placeholder || '',
          maxLength: el.maxLength && el.maxLength > 0 ? el.maxLength : undefined,
          options: options.length ? options : undefined
        });
      }
    }

    fields.forEach((f, i) => {
      if (!f.label) f.label = `Untitled question ${i + 1} (${f.tag})`;
    });

    return {
      fields,
      manualUploadCount: manualUploadElements.length,
      manualUploadLabels: manualUploadElements.map((m) => m.label),
      pageTitle: document.title,
      pageUrl: location.href
    };
  }

  root.JobFill.FieldScanner = {
    FIELD_ID_ATTR,
    assignId,
    isFieldEmpty,
    scanFields,
    // Safe passive alias for any legacy callers — NEVER clicks
    scanFieldsWithCustomDropdowns: () => Promise.resolve(scanFields()),
    getManualUploadElements: () => manualUploadElements
  };
})();

module.exports = globalThis.JobFill.FieldScanner;
