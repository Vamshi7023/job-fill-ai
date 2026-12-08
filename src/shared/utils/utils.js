// JobFill AI — Shared Utilities
(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : self);
  root.JobFill = root.JobFill || {};

  function isVisible(el) {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    const style = (typeof window !== 'undefined' && window.getComputedStyle) ? window.getComputedStyle(el) : null;
    if (style && (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0')) {
      return false;
    }
    return true;
  }

  function isGenericLabel(str) {
    if (!str) return true;
    const lower = str.trim().toLowerCase();
    const genericPatterns = [
      /^single\s*line\s*text$/i,
      /^multi(?:ple)?\s*line\s*text$/i,
      /^text\s*box$/i,
      /^text\s*field$/i,
      /^input$/i,
      /^text$/i,
      /^textarea$/i,
      /^choice$/i,
      /^single\s*choice$/i,
      /^multiple\s*choice$/i,
      /^answer$/i,
      /^enter\s*(?:your\s*)?answer$/i,
      /^type\s*(?:your\s*)?answer$/i,
      /^question$/i,
      /^untitled\s*question(?:\s*\d+)?$/i,
      /^required\s*(?:question|field)?$/i,
      /^placeholder$/i
    ];
    return genericPatterns.some((p) => p.test(lower));
  }

  function cleanLabel(raw) {
    if (!raw) return '';
    return raw
      .replace(/^Q(?:uestion)?\s*\d+[\s.:)\-—]+/i, '') // "Question 1: ", "Q1. "
      .replace(/^\d+[\s.:)\-—]+/, '')                   // "1. ", "1) ", "1 - "
      .replace(/\s*\*\s*$/, '')                         // trailing "*"
      .replace(/\s*\(Required\)\s*$/i, '')              // trailing "(Required)"
      .replace(/\s*\[Required\]\s*$/i, '')
      .replace(/[\s.:\-—]+$/, '')                       // trailing periods, colons, dashes
      .replace(/\s+/g, ' ')
      .trim();
  }

  function formatBytes(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  // ─── Semantic Type Validators ───────────────────────────────────────────
  function isValidUrl(val) {
    if (!val || typeof val !== 'string') return false;
    const str = val.trim();
    return /^https?:\/\/|^(?:www\.)?[a-zA-Z0-9_\-]+\.[a-zA-Z]{2,}/i.test(str);
  }

  function isValidPhone(val) {
    if (!val || typeof val !== 'string') return false;
    const str = val.trim();
    if (/^https?:\/\//i.test(str) || /\.com\b|\/file\/d\//i.test(str)) return false;
    return /\d{5,}/.test(str);
  }

  function isValidEmail(val) {
    if (!val || typeof val !== 'string') return false;
    const str = val.trim();
    if (/^https?:\/\//i.test(str) || str.includes(' ')) return false;
    return str.includes('@') && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str);
  }

  function isSkillsText(val) {
    if (!val || typeof val !== 'string') return false;
    return /\b(?:node\.?js|javascript|react|python|express|mongodb|sql|java|c\+\+|html|css|api)\b/i.test(val);
  }

  function isEducationText(val) {
    if (!val || typeof val !== 'string') return false;
    return /university|institute|college|school|vit\b|b\.?tech|m\.?tech/i.test(val);
  }

  function isGpaText(val) {
    if (!val || typeof val !== 'string') return false;
    const str = val.trim();
    if (/\b(?:cgpa|gpa|marks|percentage)\b|%/i.test(str)) return true;
    if (/^\d{1,2}(?:\.\d{1,3})?(?:\s*\/\s*(?:10|4|100))?$/.test(str)) return true;
    return false;
  }

  function cleanMajorText(val) {
    if (!val || typeof val !== 'string') return '';
    let cleaned = val.trim()
      .replace(/^(?:m\.?tech(?:\s*integrated)?|integrated\s*m\.?tech|b\.?tech|bachelor\s*(?:of\s*)?[a-z]*|master\s*(?:of\s*)?[a-z]*)\s*(?:in\s*|integrated\s*)?/i, '')
      .replace(/^[-–—:\s]+/, '')
      .trim();
    if (!cleaned || isGpaText(cleaned)) return 'Computer Science and Engineering';
    return cleaned;
  }

  function isPlaceholderOption(text, value) {
    const t = (text || '').trim().toLowerCase();
    const v = (value || '').trim().toLowerCase();
    return !v || v === '0' || /^(?:select|choose|month|year|day|--select--|please select|\s*)$/i.test(t);
  }

  function isSpokenLanguageText(val) {
    if (!val || typeof val !== 'string') return false;
    return /\b(?:english|hindi|kannada|telugu|tamil|malayalam|marathi|bengali|gujarati|punjabi|urdu|spanish|french|german|mandarin|japanese|chinese|russian|arabic|italian|portuguese)\b/i.test(val);
  }

  function isProgrammingLanguageText(val) {
    if (!val || typeof val !== 'string') return false;
    return /\b(?:javascript|js|typescript|ts|python|java|c\+\+|c#|golang|go|rust|ruby|php|swift|kotlin|node\.?js|sql|html|css)\b/i.test(val);
  }

  function extractProgrammingLanguages(skillsText, resumeText) {
    const combined = `${skillsText || ''} ${resumeText || ''}`;
    const languages = [
      { name: 'JavaScript', pattern: /\b(?:javascript|js)\b/i },
      { name: 'TypeScript', pattern: /\b(?:typescript|ts)\b/i },
      { name: 'Python', pattern: /\bpython\b/i },
      { name: 'Node.js', pattern: /\bnode(?:\.js)?\b/i },
      { name: 'Java', pattern: /\bjava\b(?!script)/i },
      { name: 'C++', pattern: /\bc\+\+\b/i },
      { name: 'Go', pattern: /\b(?:golang|go)\b/i },
      { name: 'Rust', pattern: /\brust\b/i },
      { name: 'SQL', pattern: /\bsql\b/i }
    ];
    const found = languages.filter((l) => l.pattern.test(combined)).map((l) => l.name);
    return found.length > 0 ? found.join(', ') : 'JavaScript, Python';
  }

  function isProjectQuestion(label) {
    if (!label || typeof label !== 'string') return false;
    const l = cleanLabel(label).toLowerCase();
    if (!l) return false;

    // Disqualify simple file attachments or generic name/employer questions
    if (/\b(?:file|attachment|upload|resume|cv)\b/i.test(l) && !/\b(?:describe|details?|built|problem|solve|project)\b/i.test(l)) {
      return false;
    }

    return (
      /\b(?:tell\s*us|describe|explain|share|give|mention)\b.*\bproject/i.test(l) ||
      /\bproject[s]?\b.*\b(?:built|developed|created|worked\s*on|designed|shipped|live|github)/i.test(l) ||
      /\b(?:project|product|system|application|app)\s*(?:or\s*(?:product|project)\s*)?(?:you\s*)?(?:have\s*)?(?:built|created|developed|designed|shipped|worked\s*on)\b/i.test(l) ||
      /\b(?:1[-–—]2\s*projects?|key\s*projects?|recent\s*projects?|featured\s*projects?)\b/i.test(l) ||
      /\bhardest\s*technical\s*(?:problem|challenge|issue)\b/i.test(l) ||
      /\bmost\s*(?:challenging|complex|significant|proud)\s*(?:technical\s*)?(?:problem|challenge|project)\b/i.test(l) ||
      /\bwhat\s*problem\s*does\s*(?:it|your\s*(?:project|product))\s*solve\b/i.test(l) ||
      /\bproject\s*(?:details?|description|overview|summary)\b/i.test(l) ||
      /\btechnical\s*(?:problem|challenge)\s*you\s*(?:solved|overcame|faced)\b/i.test(l) ||
      /\bproduct\s*you\s*(?:personally\s*)?(?:have\s*)?built\b/i.test(l) ||
      /\bwhat\s*did\s*you\s*(?:personally\s*)?(?:build|develop)\b/i.test(l)
    );
  }

  function isProjectLinkQuestion(label, fieldType) {
    if (!label || typeof label !== 'string') return false;
    const l = cleanLabel(label).toLowerCase();
    if (!l) return false;

    // If it's explicitly asking for a narrative story/challenge, it's NOT just a link
    if (/\b(?:tell\s*us|describe|explain|what\s*problem|hardest|personally\s*build)\b/i.test(l)) {
      return false;
    }

    // Explicit project link/URL questions
    if (/\b(?:project|live|demo|deployed)\s*(?:link|url|website|demo|site)\b/i.test(l) ||
        /\b(?:link|url)\s*(?:to|of)?\s*(?:your\s*)?(?:project|product|demo)\b/i.test(l) ||
        /\bgithub\s*\/\s*(?:live|demo|project)\s*link\b/i.test(l) ||
        /\bproject\s*github\s*(?:link|url)?\b/i.test(l)) {
      return true;
    }

    if (fieldType === 'url' && /\bproject\b/i.test(l)) {
      return true;
    }

    return false;
  }

  function getChoiceOptionText(el) {
    if (!el) return '';
    // 1. Direct answer attributes (Google Forms, Greenhouse, WAI-ARIA)
    const directAttr = el.getAttribute ? (el.getAttribute('data-answer-value') || el.getAttribute('data-value') || el.getAttribute('aria-label')) : null;
    if (directAttr && directAttr.trim()) return directAttr.trim();

    // 2. Google Forms specific label container
    const gContainer = el.closest ? el.closest('.docssharedWizToggleLabeledContainer, [class*="ToggleLabeledContainer"]') : null;
    if (gContainer) {
      const content = gContainer.querySelector('.docssharedWizToggleLabeledContent, .exportLabel, .aDTYNe, [class*="ToggleLabeledContent"]');
      if (content && content.innerText && content.innerText.trim()) {
        return content.innerText.trim();
      }
    }

    // 3. Closest standard label
    const label = el.closest ? el.closest('label') : null;
    if (label && label.innerText && label.innerText.trim()) {
      return label.innerText.trim();
    }

    // 4. Closest row or list item container text
    const parentCard = el.closest ? el.closest('.eEgANe, tr, li, [role="listitem"]') : null;
    if (parentCard) {
      const textEl = parentCard.querySelector('.aDTYNe, .exportLabel, label, span[class*="label"], [class*="Content"]');
      if (textEl && textEl.innerText && textEl.innerText.trim()) {
        return textEl.innerText.trim();
      }
    }

    // 5. Direct element text
    return (el.innerText || el.textContent || el.value || '').trim();
  }

  root.JobFill.Utils = {
    isVisible,
    isGenericLabel,
    cleanLabel,
    formatBytes,
    isValidUrl,
    isValidPhone,
    isValidEmail,
    isSkillsText,
    isEducationText,
    isGpaText,
    cleanMajorText,
    isPlaceholderOption,
    isSpokenLanguageText,
    isProgrammingLanguageText,
    extractProgrammingLanguages,
    isProjectQuestion,
    isProjectLinkQuestion,
    getChoiceOptionText
  };
})();

module.exports = globalThis.JobFill.Utils;

