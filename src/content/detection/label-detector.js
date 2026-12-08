// JobFill AI — Content Script Label Detector Engine
(function () {
  require('../../shared/utils/utils.js');
  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : self);
  root.JobFill = root.JobFill || {};
  const utils = root.JobFill.Utils || {};

  function isVisible(el) {
    return utils.isVisible ? utils.isVisible(el) : true;
  }

  function isGenericLabel(str) {
    return utils.isGenericLabel ? utils.isGenericLabel(str) : false;
  }

  function cleanLabel(raw) {
    return utils.cleanLabel ? utils.cleanLabel(raw) : (raw || '').trim();
  }

  function labelFromQuestionCard(el) {
    // 1. Microsoft Forms question cards
    const msCard = el.closest(
      '[data-automation-id="questionItem"], .office-form-question, [class*="questionItem"], [class*="office-form-question"], [class*="question-container"], [data-automation-id="question-container"]'
    );
    if (msCard) {
      const msTitle = msCard.querySelector(
        '[data-automation-id="questionTitle"], [data-automation-id="question-title"], .office-form-question-title, [class*="question-title"], [class*="questionTitle"], [id^="QuestionId_"], .text-format-content, [role="heading"]'
      );
      if (msTitle && msTitle.innerText.trim()) {
        const cleaned = cleanLabel(msTitle.innerText.trim());
        if (cleaned && !isGenericLabel(cleaned)) return cleaned;
      }
    }

    // 2. Single-question card / container (Google Forms, Greenhouse, Lever, Workday, custom cards)
    const cardSelectors = [
      '[role="listitem"]',
      'fieldset',
      '[class*="form-group"]',
      '[class*="form-field"]',
      '[class*="form-row"]',
      '[class*="form-item"]',
      '[class*="formItem"]',
      '[class*="field-wrapper"]',
      '[class*="field_wrapper"]',
      '[class*="input-wrapper"]',
      '[class*="control-group"]',
      '[class*="form_group"]',
      '[class*="form_field"]',
      '[class*="field"]',
      '[jsmodel]',
      '[data-item-id]',
      '.geS5n',
      '.Qr7Oae',
      'li'
    ];

    let current = el.parentElement;
    while (current && current !== document.body && current !== document.documentElement && current.tagName !== 'FORM') {
      const isCard = cardSelectors.some((sel) => current.matches(sel));
      if (isCard) {
        // Guard: only consider this a single-question card if it contains <= 2 interactive inputs
        const interactiveInputs = current.querySelectorAll('input:not([type="hidden"]), select, textarea');
        if (interactiveInputs.length <= 2) {
          const labelEl = current.querySelector('label, [role="heading"], [class*="heading"], [class*="title"], [class*="label"], [class*="M7eMe"], .M7eMe, [jsname="r3E8ec"], [data-automation-id="questionTitle"], legend');
          if (labelEl && !labelEl.contains(el)) {
            const text = cleanLabel(labelEl.innerText ? labelEl.innerText.trim() : '');
            if (text && !isGenericLabel(text)) return text;
          }
        }
      }
      current = current.parentElement;
    }

    return '';
  }

  function labelFromPrecedingSibling(el) {
    let current = el;
    for (let depth = 0; depth < 3; depth++) {
      let prev = current.previousElementSibling;
      while (prev) {
        if (isVisible(prev)) {
          const candidate = prev.matches('label, [class*="label"], [class*="title"], [role="heading"], legend')
            ? prev
            : prev.querySelector('label, [class*="label"], [class*="title"], [role="heading"], legend') || prev;

          // Reject if it contains other interactive inputs
          if (!candidate.querySelector('input:not([type="hidden"]), select, textarea')) {
            const text = cleanLabel(candidate.innerText ? candidate.innerText.trim() : '');
            if (text && text.length < 1000 && !isGenericLabel(text)) {
              return text;
            }
          }
        }
        prev = prev.previousElementSibling;
      }
      if (!current.parentElement || current.parentElement === document.body || current.parentElement.tagName === 'FORM') {
        break;
      }
      const parentInputs = current.parentElement.querySelectorAll('input:not([type="hidden"]), select, textarea');
      if (parentInputs.length > 2) break;
      current = current.parentElement;
    }
    return '';
  }

  function labelFromAttributes(el) {
    const rawAttrs = [
      el.getAttribute('aria-label'),
      el.placeholder,
      el.name,
      el.id
    ];
    for (const raw of rawAttrs) {
      if (!raw || typeof raw !== 'string') continue;
      const cleaned = cleanLabel(
        raw
          .replace(/([a-z])([A-Z])/g, '$1 $2')
          .replace(/[_\-.:]+/g, ' ')
          .replace(/\b(id|input|text|txt|val|field|control|custom)\b/gi, '')
          .trim()
      );
      if (cleaned && !isGenericLabel(cleaned)) {
        if (/linkedin|phone|mobile|cell|telephone|email|mail|resume|cv|drive|portfolio|github|website|salary|ctc|stipend|location|experience|university|college|school|degree|major|department|branch|specialization|gpa|cgpa|grade|grad|gradyear|graduation|startyear|endyear|startmonth|endmonth|fromyear|toyear|frommonth|tomonth|passout|passing|gender|address|pincode|zip/i.test(cleaned)) {
          return cleaned;
        }
      }
    }
    return '';
  }

  function guessLabelByLayout(el) {
    const elRect = el.getBoundingClientRect();
    if (elRect.width === 0 && elRect.height === 0) return '';

    const container = el.closest('form, [role="form"], [class*="form"], section, main') || document.body;
    if (!container) return '';

    const allNodes = container.querySelectorAll('label, [class*="label"], [class*="title"], [role="heading"], legend, span, p, b, strong, div');
    const candidates = [];

    for (const node of allNodes) {
      if (node.contains(el) || el.contains(node)) continue;
      if (!isVisible(node)) continue;

      // Reject any node that contains other interactive inputs (such as sibling field cards/rows)
      if (node.querySelector('input:not([type="hidden"]), select, textarea')) continue;

      const text = node.innerText && node.innerText.trim();
      if (!text || text.length > 1000 || isGenericLabel(text)) continue;

      const nodeRect = node.getBoundingClientRect();
      if (nodeRect.width === 0 && nodeRect.height === 0) continue;

      // ABSOLUTE RULE: A label physically BELOW the input (top > bottom of input) is NEVER a question title!
      if (nodeRect.top > elRect.bottom - 4) continue;

      // Case 1: Node is physically ABOVE the input
      const distY = elRect.top - nodeRect.bottom;
      const distX = Math.abs(elRect.left - nodeRect.left);

      if (distY >= -10 && distY <= 180) {
        if (distX <= 220) {
          let score = (200 - distY) * 2 - distX;
          if (node.tagName === 'LABEL') score += 100;
          if (node.matches('[class*="label"], [class*="title"]')) score += 50;
          candidates.push({ node, text, score });
          continue;
        }
      }

      // Case 2: Node is horizontally to the LEFT of the input (inline label layout)
      const distLeft = elRect.left - nodeRect.right;
      const distTopAlign = Math.abs(elRect.top - nodeRect.top);
      if (distLeft >= -5 && distLeft <= 250 && distTopAlign <= 35) {
        let score = (250 - distLeft) * 1.5 - distTopAlign * 2;
        if (node.tagName === 'LABEL') score += 100;
        if (node.matches('[class*="label"], [class*="title"]')) score += 50;
        candidates.push({ node, text, score });
      }
    }

    if (!candidates.length) return '';
    candidates.sort((a, b) => b.score - a.score);
    return cleanLabel(candidates[0].text);
  }

  function rawLabelFor(el) {
    // 1. Direct question card detection (Microsoft Forms, Google Forms, single-field wrappers)
    const cardLabel = labelFromQuestionCard(el);
    if (cardLabel) return cardLabel;

    // 2. aria-labelledby (W3C standard - prioritized on Microsoft Forms)
    const labelledBy = el.getAttribute('aria-labelledby');
    if (labelledBy) {
      const parts = labelledBy
        .split(/\s+/)
        .map((id) => document.getElementById(id)?.innerText?.trim())
        .filter(Boolean);
      if (parts.length) {
        const idParts = labelledBy.split(/\s+/);
        let foundTitle = '';
        for (const id of idParts) {
          if (/^QuestionId_/i.test(id)) {
            const titleEl = document.getElementById(id);
            if (titleEl && titleEl.innerText.trim()) {
              foundTitle = cleanLabel(titleEl.innerText.trim());
              break;
            }
          }
        }
        if (foundTitle && !isGenericLabel(foundTitle)) return foundTitle;

        const combined = cleanLabel(parts.join(' '));
        if (combined && !isGenericLabel(combined)) return combined;
      }
    }

    // 3. Native <label for="..."> matching el.id OR el.name
    if (el.id) {
      const lbl = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (lbl && lbl.innerText.trim()) {
        const cleaned = cleanLabel(lbl.innerText.trim());
        if (cleaned && !isGenericLabel(cleaned)) return cleaned;
      }
    }
    if (el.name) {
      const lbl = document.querySelector(`label[for="${CSS.escape(el.name)}"]`);
      if (lbl && lbl.innerText.trim()) {
        const cleaned = cleanLabel(lbl.innerText.trim());
        if (cleaned && !isGenericLabel(cleaned)) return cleaned;
      }
    }

    // 4. Wrapping <label>
    const closestLabel = el.closest('label');
    if (closestLabel) {
      const clone = closestLabel.cloneNode(true);
      clone.querySelectorAll('input,select,textarea').forEach((n) => n.remove());
      const text = cleanLabel(clone.innerText.trim());
      if (text && !isGenericLabel(text)) return text;
    }

    // 5. Preceding sibling label or wrapper preceding sibling
    const siblingLabel = labelFromPrecedingSibling(el);
    if (siblingLabel) return siblingLabel;

    // 6. aria-label (ONLY if not generic like "Single line text")
    const ariaLabel = el.getAttribute('aria-label');
    if (ariaLabel) {
      const cleaned = cleanLabel(ariaLabel.trim());
      if (cleaned && !isGenericLabel(cleaned)) return cleaned;
    }

    // 7. Attributes (semantic id, name, placeholder keyword extraction)
    const attrLabel = labelFromAttributes(el);
    if (attrLabel) return attrLabel;

    // 8. Geometry-based layout guessing (strictly above or to the left)
    const layoutGuess = guessLabelByLayout(el);
    if (layoutGuess) {
      const cleaned = cleanLabel(layoutGuess);
      if (cleaned && !isGenericLabel(cleaned)) return cleaned;
    }

    // 9. Generic placeholder or name fallback
    if (el.placeholder && !isGenericLabel(el.placeholder)) {
      const cleaned = cleanLabel(el.placeholder.trim());
      if (cleaned && !isGenericLabel(cleaned)) return cleaned;
    }
    if (el.name && !isGenericLabel(el.name)) {
      const cleaned = cleanLabel(el.name.replace(/[_-]/g, ' ').trim());
      if (cleaned && !isGenericLabel(cleaned)) return cleaned;
    }

    return '';
  }

  function disambiguateDateOrDurationInput(el, baseLabel) {
    if (!el || !baseLabel) return baseLabel;
    const isDuration = /\b(?:duration|period|dates?\s*(?:attended)?|dates?\s*of\s*employment|time\s*period)\b/i.test(baseLabel);
    if (!isDuration) return baseLabel;

    // Check if element has attribute indicating its role (e.g. name="startYear", id="toMonth")
    const rawAttrs = `${el.name || ''} ${el.id || ''} ${el.getAttribute('aria-label') || ''} ${el.placeholder || ''}`;
    if (/\b(?:start\s*year|from\s*year|beginning\s*year)\b/i.test(rawAttrs)) return 'Start Year';
    if (/\b(?:start\s*month|from\s*month|beginning\s*month)\b/i.test(rawAttrs)) return 'Start Month';
    if (/\b(?:grad(?:uation)?\s*year|end\s*year|to\s*year|completion\s*year|passout\s*year|passing\s*year)\b/i.test(rawAttrs)) return 'Graduation Year';
    if (/\b(?:grad(?:uation)?\s*month|end\s*month|to\s*month|completion\s*month)\b/i.test(rawAttrs)) return 'Graduation Month';

    // Disambiguate based on container siblings and option content
    const container = el.closest('[class*="duration"], [class*="period"], [class*="date"], .field-row, .form-group, fieldset, tr, div') || el.parentElement;
    if (!container) return baseLabel;

    const isMonthSelect = (sel) => {
      if (sel.tagName !== 'SELECT') return false;
      const opts = Array.from(sel.options);
      return opts.some((o) => /^(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|january|february|month)$/i.test(o.textContent.trim()));
    };

    const isYearSelect = (sel) => {
      if (sel.tagName !== 'SELECT') return false;
      const opts = Array.from(sel.options);
      return opts.some((o) => /^(?:19|20)\d\d$|^year$/i.test(o.textContent.trim()));
    };

    const allSelects = Array.from(container.querySelectorAll('select'));
    if (allSelects.length >= 2) {
      const monthSelects = allSelects.filter(isMonthSelect);
      const yearSelects = allSelects.filter(isYearSelect);

      if (monthSelects.includes(el)) {
        const idx = monthSelects.indexOf(el);
        return idx === 0 ? 'Start Month' : 'Graduation Month';
      }

      if (yearSelects.includes(el)) {
        const idx = yearSelects.indexOf(el);
        return idx === 0 ? 'Start Year' : 'Graduation Year';
      }

      // If generic selects (e.g. 4 selects in row: Month, Year, Month, Year)
      if (allSelects.length === 4) {
        const idx = allSelects.indexOf(el);
        if (idx === 0) return 'Start Month';
        if (idx === 1) return 'Start Year';
        if (idx === 2) return 'Graduation Month';
        if (idx === 3) return 'Graduation Year';
      } else if (allSelects.length === 2) {
        const idx = allSelects.indexOf(el);
        return idx === 0 ? 'Start Year' : 'Graduation Year';
      }
    }

    return baseLabel;
  }

  function labelFor(el) {
    const raw = rawLabelFor(el);
    return disambiguateDateOrDurationInput(el, raw);
  }

  function findGroupLabel(group) {
    if (!group[0]) return '';
    const cardLabel = labelFromQuestionCard(group[0]);
    if (cardLabel) return cardLabel;
    const container = group[0].closest('[data-automation-id="questionItem"], .office-form-question, [class*="questionItem"], fieldset, div, li, tr, section');
    const legend = container?.querySelector('[data-automation-id="questionTitle"], .office-form-question-title, legend');
    if (legend && legend.innerText.trim()) return cleanLabel(legend.innerText.trim());
    return '';
  }

  root.JobFill.LabelDetector = {
    labelFor,
    labelFromQuestionCard,
    labelFromPrecedingSibling,
    labelFromAttributes,
    guessLabelByLayout,
    findGroupLabel
  };
})();

module.exports = globalThis.JobFill.LabelDetector;

