// JobFill AI — Content Script Field Scanner (100% Passive & Non-Intrusive)
(function () {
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
    if (field.tag === 'radio-group') {
      const radios = document.querySelectorAll(`input[type="radio"][data-jobfill-group="${CSS.escape(field.id)}"], [role="radio"][data-jobfill-group="${CSS.escape(field.id)}"]`);
      return !Array.from(radios).some((r) => r.checked || r.getAttribute('aria-checked') === 'true');
    }

    // Custom dropdown / combobox
    if (field.tag === 'custom-select' || field.tag === 'combobox') {
      const trigger = document.querySelector(`[${FIELD_ID_ATTR}="${CSS.escape(field.id)}"]`);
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

    const el = document.querySelector(`[${FIELD_ID_ATTR}="${CSS.escape(field.id)}"]`);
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
    const nodes = Array.from(document.querySelectorAll('input, select, textarea, [role="radiogroup"]'));
    const fields = [];
    const radioGroupsSeen = new Set();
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
      if (el.getAttribute('role') === 'radiogroup') {
        const radios = Array.from(el.querySelectorAll('[role="radio"]'));
        if (!radios.length) continue;
        const options = radios.map((r) => {
          const text = r.getAttribute('data-value') || r.getAttribute('aria-label') || r.innerText.trim();
          return { value: text, text: text };
        });
        const id = assignId(el, counter++);
        radios.forEach((r) => r.setAttribute('data-jobfill-group', id));
        fields.push({
          id,
          tag: 'radio-group',
          label: (detector.labelFor ? detector.labelFor(el) : '') || el.getAttribute('aria-label') || (detector.findGroupLabel ? detector.findGroupLabel(radios) : '') || options.map((o) => o.text).join(' / '),
          options: options.map((o) => ({ value: o.value, text: o.text }))
        });
        continue;
      }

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
