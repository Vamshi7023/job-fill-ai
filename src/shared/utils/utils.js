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
    extractProgrammingLanguages
  };
})();

