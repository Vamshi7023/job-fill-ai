// JobFill AI — Content Script DOM Form Filler & Section Expander
(function () {
  require('../../shared/utils/utils.js');
  require('../detection/field-scanner.js');
  require('../detection/label-detector.js');
  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : self);
  root.JobFill = root.JobFill || {};

  const FIELD_ID_ATTR = 'data-jobfill-id';

  const cssEscape = (str) => {
    if (typeof CSS !== 'undefined' && CSS.escape) return CSS.escape(str);
    return String(str).replace(/["\\]/g, '\\$&');
  };
  let hasAttemptedSectionExpansion = false;

  function isVisible(el) {
    const utils = root.JobFill.Utils || {};
    return utils.isVisible ? utils.isVisible(el) : true;
  }

  async function expandSections(experienceCount, educationCount) {
    if (hasAttemptedSectionExpansion) {
      return { experienceAdded: 0, educationAdded: 0 };
    }
    hasAttemptedSectionExpansion = true;

    // Check if the page already has multiple experience or education fields present
    const expCandidates = document.querySelectorAll('input[name*="job" i], input[name*="company" i], input[name*="exp" i], textarea[name*="exp" i]');
    if (expCandidates.length >= 3) {
      return { experienceAdded: 0, educationAdded: 0 };
    }

    const experienceAdded = await clickAddButtons(
      /add\s+(experience|work)\s*(detail|entry|history)?/i,
      Math.max(0, Math.min(2, experienceCount - 1))
    );
    const educationAdded = await clickAddButtons(
      /add\s+(education|school|degree)\s*(detail|entry)?/i,
      Math.max(0, Math.min(1, educationCount - 1))
    );
    return { experienceAdded, educationAdded };
  }

  async function clickAddButtons(pattern, count) {
    let clicked = 0;
    while (clicked < count) {
      const button = Array.from(document.querySelectorAll('button, [role="button"]'))
        .find((el) => isVisible(el) && pattern.test((el.innerText || el.getAttribute('aria-label') || '').trim()));
      if (!button) break;
      button.click();
      clicked++;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    return clicked;
  }

  function setNativeValue(el, value) {
    el.dispatchEvent(new Event('focus', { bubbles: true }));
    const proto = Object.getPrototypeOf(el);
    const descriptor = Object.getOwnPropertyDescriptor(proto, 'value') ||
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(proto), 'value');
    if (descriptor && descriptor.set) {
      descriptor.set.call(el, value);
    } else {
      el.value = value;
    }
    try {
      el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: String(value) }));
    } catch (e) {
      // InputEvent constructor fallback
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  function flagField(el) {
    el.style.outline = '2px solid #f5b942';
    el.style.outlineOffset = '1px';
  }

  function attachFileToInput(el, fileData) {
    try {
      if (!el || !fileData) return false;

      // Support dataBase64, data, or base64 keys
      const rawBase64 = fileData.dataBase64 || fileData.data || fileData.base64;
      if (!rawBase64 || typeof rawBase64 !== 'string') {
        console.warn('JobFill AI: Resume file data missing base64 payload.');
        return false;
      }

      // Strip potential data URI prefix and all whitespace/newlines
      let cleanBase64 = rawBase64.replace(/^data:[^;]+;base64,/i, '').replace(/\s+/g, '');

      // Ensure valid 4-character padding for base64
      while (cleanBase64.length % 4 !== 0) {
        cleanBase64 += '=';
      }

      const bytes = atob(cleanBase64);
      const arr = new Uint8Array(bytes.length);
      for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);

      const fileName = fileData.name || 'resume.pdf';
      const fileType = fileData.type || 'application/pdf';
      let file;
      try {
        file = new File([arr], fileName, {
          type: fileType,
          lastModified: Date.now()
        });
      } catch (fileErr) {
        const blob = new Blob([arr], { type: fileType });
        blob.name = fileName;
        blob.lastModifiedDate = new Date();
        file = blob;
      }

      let dt = null;
      try {
        dt = new DataTransfer();
        dt.items.add(file);
      } catch (dtErr) {
        console.warn('JobFill AI: DataTransfer creation failed:', dtErr);
      }

      // Safe setter for modern frameworks (React, Angular, etc.)
      let assigned = false;
      if (dt && dt.files) {
        try {
          const proto = HTMLInputElement.prototype;
          const descriptor = Object.getOwnPropertyDescriptor(proto, 'files');
          if (descriptor && descriptor.set) {
            descriptor.set.call(el, dt.files);
          } else {
            el.files = dt.files;
          }
          assigned = true;
        } catch (propErr) {
          try {
            el.files = dt.files;
            assigned = true;
          } catch (assignErr) {
            console.warn('JobFill AI: Direct files assignment failed:', assignErr);
          }
        }
      }

      // Dispatch user interaction events
      try {
        el.dispatchEvent(new Event('pointerdown', { bubbles: true }));
        el.dispatchEvent(new Event('mousedown', { bubbles: true }));
        el.dispatchEvent(new Event('focus', { bubbles: true }));
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.dispatchEvent(new Event('blur', { bubbles: true }));
      } catch (e) {
        // Safe ignore
      }

      // Dispatch synthetic drag-and-drop events (for Keka, Workday, Greenhouse dropzones)
      if (dt) {
        try {
          const dropTargets = [
            el,
            el.parentElement,
            el.closest ? el.closest('.keka-file-upload, [class*="upload"], [class*="drop"], label, div') : null
          ].filter(Boolean);

          const seen = new Set();
          for (const target of dropTargets) {
            if (seen.has(target)) continue;
            seen.add(target);
            try {
              const dropEvent = new DragEvent('drop', {
                bubbles: true,
                cancelable: true,
                dataTransfer: dt
              });
              target.dispatchEvent(dropEvent);
            } catch (dragErr) {
              // Ignore synthetic drag failure
            }
          }
        } catch (dragWrapErr) {
          // Safe ignore
        }
      }

      try {
        const form = el.closest ? el.closest('form') : null;
        if (form) form.dispatchEvent(new Event('change', { bubbles: true }));
      } catch (formErr) {
        // Safe ignore
      }

      try {
        el.style.outline = '2px solid #34d399';
        el.style.outlineOffset = '2px';
        const container = el.closest ? el.closest('.keka-file-upload, [class*="drop"], [class*="upload"], [class*="file"], label, div') : null;
        if (container && container !== document.body) {
          container.style.outline = '2px solid #34d399';
          container.style.outlineOffset = '2px';
        }
      } catch (styleErr) {
        // Safe ignore
      }

      return assigned || true;
    } catch (err) {
      console.error('JobFill AI: Failed to attach file to input:', err?.message || err);
      return false;
    }
  }

  // ─── Custom Dropdown Filler ────────────────────────────────────────────────

  /**
   * Fill a custom (non-native) dropdown by:
   * 1. Opening the trigger element
   * 2. Waiting for options to appear in the DOM
   * 3. Finding the best-matching option and clicking it
   *
   * Returns true if successfully filled, false otherwise.
   */
  async function fillCustomSelect(trigger, targetValue, fieldOptions) {
    if (!trigger || !targetValue) return false;

    const targetLower = String(targetValue).trim().toLowerCase();

    // ── Helper: find best match in a list of option elements ──────────────
    function findBestOptionEl(optionEls) {
      let exactText  = null;
      let exactValue = null;
      let startsWith = null;
      let contains   = null;

      for (const el of optionEls) {
        if (!isVisible(el)) continue;
        const text  = (el.getAttribute('data-value') || el.getAttribute('aria-label') || el.innerText || el.textContent || '').trim();
        const value = (el.getAttribute('data-value') || el.getAttribute('value') || '').trim();
        const textL  = text.toLowerCase();
        const valueL = value.toLowerCase();

        // Skip obvious placeholder items
        if (/^(select|choose|--|please select|none)$/i.test(text)) continue;

        if (textL === targetLower || valueL === targetLower) { exactText = el; break; }
        if (!exactValue  && (valueL === targetLower))            exactValue  = el;
        if (!startsWith  && textL.startsWith(targetLower))       startsWith  = el;
        if (!contains    && targetLower.length >= 3 && textL.includes(targetLower)) contains = el;
      }
      return exactText || exactValue || startsWith || contains || null;
    }

    // ── Step 1: Open the dropdown ──────────────────────────────────────────
    trigger.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    trigger.dispatchEvent(new MouseEvent('mouseup',   { bubbles: true, cancelable: true }));
    trigger.click();
    trigger.dispatchEvent(new Event('focus', { bubbles: true }));

    // ── Step 2: Poll for options up to 800 ms ─────────────────────────────
    const OPTION_SELECTORS = [
      '[role="option"]', '[role="menuitem"]', '[role="listitem"]',
      'li[data-value]', 'li[class*="option"]', 'li[class*="item"]',
      '[class*="dropdown__item"]', '[class*="dropdown-item"]',
      '[class*="select__option"]', '[class*="Select-option"]',
      '[class*="menu-item"]', '[class*="list-item"]'
    ].join(', ');

    let matchEl = null;
    for (let attempt = 0; attempt < 8; attempt++) {
      await new Promise((r) => setTimeout(r, 100));

      // Search inside aria-controls panel first
      const controlsId = trigger.getAttribute('aria-controls') || trigger.getAttribute('aria-owns');
      if (controlsId) {
        const panel = document.getElementById(controlsId);
        if (panel) {
          matchEl = findBestOptionEl(panel.querySelectorAll(OPTION_SELECTORS));
          if (matchEl) break;
        }
      }

      // Search in parent hierarchy (up to 4 levels)
      let ancestor = trigger.parentElement;
      for (let i = 0; i < 4 && ancestor; i++, ancestor = ancestor.parentElement) {
        matchEl = findBestOptionEl(ancestor.querySelectorAll(OPTION_SELECTORS));
        if (matchEl) break;
      }
      if (matchEl) break;

      // Global search: any visible listbox / menu panel
      const globalPanel = document.querySelector(
        '[role="listbox"]:not([aria-hidden="true"]), [role="menu"]:not([aria-hidden="true"]), ' +
        '[class*="dropdown__menu"], [class*="dropdown-menu"], [class*="select__menu"], ' +
        '[class*="Select-menu-outer"], [class*="select-options"]'
      );
      if (globalPanel && isVisible(globalPanel)) {
        matchEl = findBestOptionEl(globalPanel.querySelectorAll(OPTION_SELECTORS));
        if (matchEl) break;
      }
    }

    if (!matchEl) {
      // If it is an input element, type the value into it as fallback so it's not left empty
      const inp = trigger.tagName === 'INPUT' ? trigger : trigger.querySelector('input');
      if (inp) setNativeValue(inp, targetValue);
      // Close dropdown via Escape and blur
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
      trigger.dispatchEvent(new Event('blur', { bubbles: true }));
      return false;
    }

    // ── Step 3: Click the matched option ──────────────────────────────────
    matchEl.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    matchEl.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    matchEl.dispatchEvent(new MouseEvent('mouseup',   { bubbles: true, cancelable: true }));
    matchEl.click();
    matchEl.dispatchEvent(new Event('click',  { bubbles: true }));
    matchEl.dispatchEvent(new Event('change', { bubbles: true }));

    // Mark the trigger with the chosen value for isFieldEmpty checks
    const chosenText = (matchEl.innerText || matchEl.textContent || '').trim();
    trigger.setAttribute('data-jobfill-value', chosenText);
    if (trigger.tagName === 'INPUT') {
      setNativeValue(trigger, chosenText);
    }

    // Brief pause to let framework state settle
    await new Promise((r) => setTimeout(r, 80));

    return true;
  }

  function applyValues(values, resumeFile) {
    let filledCount = 0;
    const needsReview = [];
    const scanner = root.JobFill.FieldScanner || {};
    const detector = root.JobFill.LabelDetector || {};
    const utils = root.JobFill.Utils || {};
    const manualUploads = scanner.getManualUploadElements ? scanner.getManualUploadElements() : [];

    for (const { el, label } of manualUploads) {
      flagField(el);
      needsReview.push(`${label} — click "Add file" and upload your resume manually (Google's file picker can't be automated by extensions)`);
    }

    // Separate custom-select items (async) from sync items so we can process them after
    const syncItems = [];
    const customSelectItems = [];

    for (const item of values) {
      if (item._tag === 'custom-select' || item._tag === 'combobox') {
        customSelectItems.push(item);
      } else {
        syncItems.push(item);
      }
    }

    // ── Process synchronous fields ─────────────────────────────────────────
    for (const item of syncItems) {
      const { id, values: multiValues, confidence, skip } = item;
      let value = item.value;
      if (skip || (value === undefined && !multiValues)) continue;

      // Checkbox group
      const groupCheckboxes = document.querySelectorAll(
        `input[type="checkbox"][data-jobfill-group="${cssEscape(id)}"], [role="checkbox"][data-jobfill-group="${cssEscape(id)}"]`
      );
      if (groupCheckboxes.length) {
        const valList = Array.isArray(value) ? value : (Array.isArray(multiValues) ? multiValues : [value]);
        let anyClicked = false;

        const getBoxText = (box) => {
          if (box.tagName === 'INPUT' && box.value) return box.value.trim().toLowerCase();
          const fromUtil = utils.getChoiceOptionText ? utils.getChoiceOptionText(box) : '';
          if (fromUtil) return fromUtil.trim().toLowerCase();
          return (
            box.getAttribute('data-answer-value') ||
            box.getAttribute('aria-label') ||
            box.innerText ||
            box.textContent ||
            ''
          ).trim().toLowerCase();
        };

        for (const rawVal of valList) {
          if (!rawVal) continue;
          const targetVal = String(rawVal).trim().toLowerCase();

          // 1. Exact match or prefix-stripped match
          let targetBox = Array.from(groupCheckboxes).find((b) => {
            const t = getBoxText(b);
            const cleanT = t.replace(/^[a-z]\.\s*/i, '').trim();
            const cleanVal = targetVal.replace(/^[a-z]\.\s*/i, '').trim();
            return t === targetVal || cleanT === cleanVal;
          });

          // 2. Dash normalization (e.g. 0–2 vs 0-2)
          if (!targetBox) {
            targetBox = Array.from(groupCheckboxes).find((b) => {
              const cleanT = getBoxText(b).replace(/[–—]/g, '-');
              const cleanVal = targetVal.replace(/[–—]/g, '-');
              return cleanT.includes(cleanVal) || cleanVal.includes(cleanT);
            });
          }

          // 3. Substring match fallback
          if (!targetBox && targetVal.length >= 3) {
            targetBox = Array.from(groupCheckboxes).find((b) => {
              const t = getBoxText(b);
              return t.includes(targetVal) || targetVal.includes(t);
            });
          }

          if (targetBox) {
            const isChecked = targetBox.checked || targetBox.getAttribute('aria-checked') === 'true';
            if (!isChecked) {
              const clickTarget = targetBox.closest('.docssharedWizToggleLabeledContainer') || targetBox;
              clickTarget.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
              clickTarget.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
              clickTarget.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
              clickTarget.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
              if (typeof clickTarget.click === 'function') clickTarget.click();
              if (typeof targetBox.click === 'function' && clickTarget !== targetBox) targetBox.click();
              clickTarget.dispatchEvent(new Event('click', { bubbles: true }));
              clickTarget.dispatchEvent(new Event('change', { bubbles: true }));
              if (targetBox.tagName === 'INPUT') targetBox.checked = true;
              if (targetBox.setAttribute) targetBox.setAttribute('aria-checked', 'true');
            }
            anyClicked = true;
          }
        }

        if (anyClicked) {
          filledCount++;
          if (confidence === 'low') { flagField(groupCheckboxes[0]); needsReview.push(item.label || id); }
        }
        continue;
      }

      // Radio group
      const groupRadios = document.querySelectorAll(`input[type="radio"][data-jobfill-group="${cssEscape(id)}"], [role="radio"][data-jobfill-group="${cssEscape(id)}"]`);
      if (groupRadios.length) {
        const valLower = String(value).trim().toLowerCase();
        const getRadioText = (r) => {
          if (r.tagName === 'INPUT' && r.value) return r.value.trim().toLowerCase();
          const fromUtil = utils.getChoiceOptionText ? utils.getChoiceOptionText(r) : '';
          if (fromUtil) return fromUtil.trim().toLowerCase();
          return (
            r.getAttribute('data-value') ||
            r.getAttribute('aria-label') ||
            r.innerText ||
            r.textContent ||
            ''
          ).trim().toLowerCase();
        };

        // 1. Exact match or prefix-stripped match (e.g. "B. Node.js..." -> "Node.js...")
        let target = Array.from(groupRadios).find((r) => {
          const t = getRadioText(r);
          const cleanT = t.replace(/^[a-z]\.\s*/i, '').trim();
          const cleanVal = valLower.replace(/^[a-z]\.\s*/i, '').trim();
          return t === valLower || cleanT === cleanVal || cleanT === valLower || t === cleanVal;
        });

        // 2. Dash normalization (e.g. 0–2 vs 0-2)
        if (!target) {
          target = Array.from(groupRadios).find((r) => {
            const cleanT = getRadioText(r).replace(/[–—]/g, '-');
            const cleanVal = valLower.replace(/[–—]/g, '-');
            return cleanT.includes(cleanVal) || cleanVal.includes(cleanT);
          });
        }

        // 2. Semantic synonym matching
        if (!target) {
          if (valLower === 'yes') {
            target = Array.from(groupRadios).find((r) => {
              const t = getRadioText(r);
              return t === 'yes' || t.startsWith('yes') || t.includes('agree') || t.includes('true') || t.includes('willing') || t.includes('comfortable');
            });
          } else if (valLower === 'no') {
            target = Array.from(groupRadios).find((r) => {
              const t = getRadioText(r);
              return t === 'no' || t.startsWith('no') || t.includes('none') || t === '0' || t.includes('never') || t.includes('nil');
            });
          } else if (valLower === '0') {
            target = Array.from(groupRadios).find((r) => {
              const t = getRadioText(r);
              return t === '0' || t.includes('none') || t.includes('zero') || t.includes('nil') || t === 'no' || t.startsWith('no');
            });
          } else if (valLower === 'immediate') {
            target = Array.from(groupRadios).find((r) => {
              const t = getRadioText(r);
              return t.includes('immediate') || t.includes('0 days') || t.includes('15 days') || t.includes('< 15') || t === 'yes';
            });
          } else if (valLower === 'fresher') {
            target = Array.from(groupRadios).find((r) => {
              const t = getRadioText(r);
              return t.includes('fresher') || t.includes('0 years') || t.includes('0-1') || t.includes('entry');
            });
          } else if (valLower === 'hybrid') {
            target = Array.from(groupRadios).find((r) => {
              const t = getRadioText(r);
              return t.includes('hybrid') || t.includes('office') || t.includes('any') || t.includes('both');
            });
          } else if (valLower === 'male') {
            target = Array.from(groupRadios).find((r) => {
              const t = getRadioText(r);
              return t === 'male' || t.startsWith('male');
            });
          }
        }

        // 3. Substring matching fallback
        if (!target) {
          target = Array.from(groupRadios).find((r) => {
            const t = getRadioText(r);
            return valLower.length >= 2 && (t.includes(valLower) || valLower.includes(t));
          });
        }
        if (target) {
          if (target.tagName === 'INPUT') {
            target.checked = true;
          }
          const clickTarget = target.closest('.docssharedWizToggleLabeledContainer') || target;
          clickTarget.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
          clickTarget.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
          clickTarget.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
          clickTarget.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
          if (typeof clickTarget.click === 'function') clickTarget.click();
          if (typeof target.click === 'function' && clickTarget !== target) target.click();
          clickTarget.dispatchEvent(new Event('click', { bubbles: true }));
          clickTarget.dispatchEvent(new Event('change', { bubbles: true }));
          if (target.setAttribute) target.setAttribute('aria-checked', 'true');
          filledCount++;
          if (confidence === 'low') { flagField(target); needsReview.push(item.label || id); }
        }
        continue;
      }

      const el = document.querySelector(`[${FIELD_ID_ATTR}="${cssEscape(id)}"]`);
      if (!el) continue;

      if (el.type === 'checkbox') {
        const boolVal = value === true || String(value).toLowerCase() === 'true' || String(value).toLowerCase() === 'yes';
        el.checked = boolVal;
        el.dispatchEvent(new Event('click', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        filledCount++;
      } else if (el.tagName === 'SELECT') {
        if (value === '' || value === null || value === undefined) {
          if (item.manualReview || confidence === 'low') {
            flagField(el);
            const reviewMsg = item.manualReview ? `${item.label || id} — please fill manually` : (item.label || id);
            if (!needsReview.includes(reviewMsg)) needsReview.push(reviewMsg);
          }
          continue;
        }

        const strVal = String(value).trim();
        if (!strVal) continue;

        const elName = (el.name || '').toLowerCase();
        const elId = (el.id || '').toLowerCase();
        const elLabel = (item.label || '').toLowerCase();
        let effectiveVal = strVal;

        // Safety Guard for Year selects: never select 1970 or 0
        if (/year|grad|passing|passout|duration/i.test(elName + ' ' + elId + ' ' + elLabel)) {
          if (effectiveVal === '1970' || effectiveVal === '0') {
            effectiveVal = '2026';
          }
        }

        const isPlaceholder = (opt) => {
          const t = (opt.textContent || '').trim().toLowerCase();
          const v = (opt.value || '').trim().toLowerCase();
          return !v || v === '0' || /^(?:select|choose|month|year|day|--select--|please select|\s*)$/i.test(t);
        };

        const options = Array.from(el.options);
        const effectiveLower = effectiveVal.toLowerCase();

        // 1. Exact value match
        let match = options.find((o) => o.value === effectiveVal || o.value.toLowerCase() === effectiveLower);

        // 2. Exact text match (ignoring placeholders)
        if (!match) {
          match = options.find((o) => !isPlaceholder(o) && o.textContent.trim().toLowerCase() === effectiveLower);
        }

        // 3. Substring match only if effectiveLower has meaningful length >= 3 and option is not placeholder
        if (!match && effectiveLower.length >= 3) {
          match = options.find((o) => !isPlaceholder(o) && o.textContent.trim().toLowerCase().includes(effectiveLower));
        }

        // 4. Prefix match (e.g. "Aug" for "August" or "August" for "Aug")
        if (!match && effectiveLower.length >= 2) {
          match = options.find((o) => {
            if (isPlaceholder(o)) return false;
            const t = o.textContent.trim().toLowerCase();
            return t.startsWith(effectiveLower) || effectiveLower.startsWith(t);
          });
        }

        if (match) {
          el.value = match.value;
          el.dispatchEvent(new Event('change', { bubbles: true }));
          filledCount++;
        } else {
          needsReview.push(item.label || id);
        }
      } else if (el.type === 'file' || item.value === 'UPLOAD_RESUME' || (el.querySelector && el.querySelector('input[type="file"]'))) {
        const fileInput = el.type === 'file' ? el : (el.querySelector ? el.querySelector('input[type="file"]') : el);
        if (fileInput && fileInput.type === 'file') {
          if (resumeFile) {
            const success = attachFileToInput(fileInput, resumeFile);
            if (success) {
              filledCount++;
            } else {
              flagField(fileInput);
              const container = (fileInput.closest ? fileInput.closest('.keka-file-upload, [class*="upload"], [class*="drop"], label') : null) || fileInput.parentElement;
              if (container && container !== document.body) flagField(container);
              needsReview.push(`${item.label || id} (please click to attach resume)`);
            }
          } else {
            flagField(fileInput);
            const container = (fileInput.closest ? fileInput.closest('.keka-file-upload, [class*="upload"], [class*="drop"], label') : null) || fileInput.parentElement;
            if (container && container !== document.body) flagField(container);
            needsReview.push(`${item.label || id} (save resume in extension to autofill)`);
          }
        } else {
          needsReview.push(item.label || id);
        }
      } else {
        if (value === '' || value === null || value === undefined) {
          if (item.manualReview || confidence === 'low') {
            flagField(el);
            const reviewMsg = item.manualReview
              ? `${item.label || id} — please fill manually`
              : (item.label || id);
            if (!needsReview.includes(reviewMsg)) needsReview.push(reviewMsg);
          }
          continue;
        }

        // Semantic safety guard at DOM application time:
        const elType = (el.type || '').toLowerCase();
        const elName = (el.name || '').toLowerCase();
        const elPlaceholder = (el.placeholder || '').toLowerCase();
        const elLabel = (item.label || '').toLowerCase();
        const valStr = String(value).trim();

        // Guard 1: URL inputs or fields clearly asking for a URL/link must NOT receive phone numbers or plain text
        if (elType === 'url' || /linkedin|portfolio|website|github|resumelink/i.test(elName) || /linkedin\.com|github\.com|https?:\/\//i.test(elPlaceholder)) {
          if (valStr && (utils.isValidUrl ? !utils.isValidUrl(valStr) : !/^https?:\/\/|^(?:www\.)?[a-zA-Z0-9_\-]+\.[a-zA-Z]{2,}/i.test(valStr))) {
            flagField(el);
            needsReview.push(`${item.label || id} (rejected non-URL value: ${valStr})`);
            continue;
          }
        }

        // Guard 2: Phone inputs or fields clearly asking for phone/mobile must NOT receive URLs
        if (elType === 'tel' || /\b(?:phone|mobile|cell|contact)\b/i.test(elName) || /\b(?:phone|mobile)\b/i.test(elPlaceholder)) {
          if (valStr && (utils.isValidPhone ? !utils.isValidPhone(valStr) : (/^https?:\/\//i.test(valStr) || /\.com\b|\/file\/d\//i.test(valStr)))) {
            flagField(el);
            needsReview.push(`${item.label || id} (rejected URL in phone field)`);
            continue;
          }
        }

        // Guard 3: Email inputs must NOT receive URLs or phone numbers
        if (elType === 'email' || /\bemail\b/i.test(elName)) {
          if (valStr && (utils.isValidEmail ? !utils.isValidEmail(valStr) : (!valStr.includes('@') || /^https?:\/\//i.test(valStr)))) {
            flagField(el);
            needsReview.push(`${item.label || id} (rejected non-email value: ${valStr})`);
            continue;
          }
        }

        // Guard 4: Degree fields must NOT receive GPA / CGPA strings
        if (/\b(?:degree|qualification|highest\s*degree)\b/i.test(elName + ' ' + elLabel) && !/\b(?:gpa|cgpa|grade|percentage|marks)\b/i.test(elName + ' ' + elLabel)) {
          if (utils.isGpaText ? utils.isGpaText(valStr) : /\b(?:cgpa|gpa|marks|percentage)\b|%/i.test(valStr)) {
            value = 'M.Tech';
          }
        }

        // Guard 5: Major fields: clean leading degree titles and reject GPA
        if (/\b(?:major|department|branch|field\s*of\s*study|speciali[sz]ation)\b/i.test(elName + ' ' + elLabel)) {
          if (utils.isGpaText && utils.isGpaText(valStr)) {
            value = 'Computer Science and Engineering';
          } else if (utils.cleanMajorText) {
            value = utils.cleanMajorText(valStr);
          }
        }

        // Guard 6: Year fields must NOT receive 1970 or 0
        if (/\b(?:year|graduation\s*year|grad\s*year|passout\s*year|passing\s*year|start\s*year|from\s*year|to\s*year|end\s*year)\b/i.test(elName + ' ' + elLabel)) {
          if (valStr === '1970' || valStr === '0') {
            value = '2026';
          }
        }

        // Guard 7: Programming language fields must NOT receive spoken human languages
        if (/\b(?:programming|coding|scripting|code\s*in)\b/i.test(elName + ' ' + elLabel)) {
          if (utils.isSpokenLanguageText ? utils.isSpokenLanguageText(valStr) : /\b(?:english|hindi|kannada|telugu|tamil|marathi|french|spanish|german)\b/i.test(valStr)) {
            value = (/\bwhat\s*programming\s*language\b|\bpreferred\s*(?:programming\s*)?language\b|\bprimary\s*language\b/i.test(elName + ' ' + elLabel))
              ? 'JavaScript'
              : 'JavaScript, Python';
          }
        }

        // Guard 8: Company / Employer fields must NEVER receive candidate's personal name
        if (/\b(?:company|employer|organization|organisation|firm|workplace)\b/i.test(elName + ' ' + elLabel)) {
          const personalDetails = (root.JobFill.personalDetails || {});
          const first = (personalDetails['pf-firstname'] || '').trim().toLowerCase();
          const last = (personalDetails['pf-lastname'] || '').trim().toLowerCase();
          const fullName = [first, last].filter(Boolean).join(' ');
          const valLower = String(value).trim().toLowerCase();
          const isNameMatch = (fullName && (valLower === fullName || fullName.includes(valLower))) ||
            (first && first.length > 2 && valLower.includes(first)) ||
            (last && last.length > 2 && valLower.includes(last));

          if (isNameMatch) {
            flagField(el);
            needsReview.push(`${item.label || id} (rejected candidate name in company field — fill manually)`);
            continue;
          }
        }

        setNativeValue(el, String(value));
        filledCount++;
      }

      if (confidence === 'low') {
        flagField(el);
        if (!needsReview.includes(item.label || id)) needsReview.push(item.label || id);
      }
    }

    // ── Process async custom-select fields ────────────────────────────────
    // Fire them sequentially so dropdown open/close events don't overlap.
    // We return a Promise that the caller (content.js triggerInstantFill) can await.
    const customSelectResult = (async () => {
      for (const item of customSelectItems) {
        const { id, value, confidence } = item;
        if (!value) {
          const csEl = document.querySelector(`[${FIELD_ID_ATTR}="${cssEscape(id)}"]`);
          if (csEl) flagField(csEl);
          needsReview.push(item.label || id);
          continue;
        }
        const triggerEl = document.querySelector(`[${FIELD_ID_ATTR}="${cssEscape(id)}"]`);
        if (!triggerEl) continue;

        const ok = await fillCustomSelect(triggerEl, value, item._options || []);
        if (ok) {
          filledCount++;
          if (confidence === 'low') {
            flagField(triggerEl);
            if (!needsReview.includes(item.label || id)) needsReview.push(item.label || id);
          }
        } else {
          flagField(triggerEl);
          needsReview.push(`${item.label || id} — dropdown option "${value}" not found, please select manually`);
        }
      }
      return { filledCount, needsReview };
    })();

    // If there are no custom-select items, return synchronously for backwards compatibility.
    if (customSelectItems.length === 0) {
      return { filledCount, needsReview };
    }
    return customSelectResult;
  }

  root.JobFill.DOMFiller = {
    setNativeValue,
    flagField,
    attachFileToInput,
    applyValues,
    expandSections
  };
})();

module.exports = globalThis.JobFill.DOMFiller;

