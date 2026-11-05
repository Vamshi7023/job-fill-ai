// JobFill AI — Direct Filler Engine
(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : self);
  root.JobFill = root.JobFill || {};

  function tryDirectFill(field, personalDetails = {}, structuredProfile = {}) {
    if (field.tag === 'file' || field.type === 'file') {
      return { id: field.id, value: 'UPLOAD_RESUME', confidence: 'high' };
    }

    const label = (field.label || '').toLowerCase();
    if (!label) return null;

    // Country dialing code
    if (/country\s*(code|dial(?:ing)?\s*code)|dial(?:ing)?\s*code|isd\s*code/i.test(label)) {
      if (field.tag === 'select' || field.tag === 'radio-group') {
        const match = (field.options || []).find((option) =>
          /^\+?91$/.test(String(option.value).trim()) ||
          /^\+?91\b/.test(String(option.text).trim()) ||
          /india/i.test(String(option.text))
        );
        return match ? { id: field.id, value: match.value, confidence: 'high' } : null;
      }
      return { id: field.id, value: '+91', confidence: 'high' };
    }

    // Textarea fields almost always need a narrative answer -> send to AI
    if (field.tag === 'textarea') return null;

    // If label suggests essay/narrative question -> send to AI (unless it's asking for numeric/total years of experience)
    const needsAiPatterns = root.JobFill.Rules?.NEEDS_AI_PATTERNS || [];
    for (const pat of needsAiPatterns) {
      if (pat.test(label) && !/\byears\b|\btotal\b|\bnumber\b/i.test(label)) return null;
    }

    // Match against direct-fill rules
    const rules = root.JobFill.Rules?.DIRECT_FILL_RULES || [];
    let bestMatch = null;
    for (const rule of rules) {
      for (const pat of rule.patterns) {
        if (pat.test(label)) {
          if (rule.priority === 'low' && bestMatch) continue;
          bestMatch = rule;
          break;
        }
      }
      if (bestMatch && bestMatch.priority !== 'low') break;
    }

    if (!bestMatch) return null;

    let value = '';
    const experiences = structuredProfile?.experiences || [];
    const education = structuredProfile?.education || [];
    const edu0 = education[0] || {};
    const utils = root.JobFill.Utils || {};

    if (bestMatch.pfId === 'pf-resumelink') {
      const link = (personalDetails['pf-resumelink'] || '').trim();
      if (link) {
        return { id: field.id, value: link, confidence: 'high' };
      }
      // Drive link not specified: return empty value with manualReview flag so AI does NOT hallucinate a fake link
      return { id: field.id, value: '', confidence: 'low', skipAI: true, manualReview: true };
    } else if (bestMatch.pfId === 'pf-university') {
      value = (personalDetails['pf-university'] || edu0.school || edu0.university || 'Vellore Institute of Technology').trim();
    } else if (bestMatch.pfId === 'pf-degree') {
      value = (personalDetails['pf-degree'] || edu0.degree || 'M.Tech').trim();
      if (utils.isGpaText ? utils.isGpaText(value) : /\bcgpa\b|\bgpa\b|\bmarks\b|%/i.test(value)) {
        value = (edu0.degree && (!utils.isGpaText || !utils.isGpaText(edu0.degree))) ? edu0.degree : 'M.Tech';
      }
    } else if (bestMatch.pfId === 'pf-major') {
      const rawMajor = (personalDetails['pf-major'] || edu0.major || edu0.fieldOfStudy || 'Computer Science Engineering').trim();
      value = utils.cleanMajorText ? utils.cleanMajorText(rawMajor) : rawMajor;
    } else if (bestMatch.pfId === 'pf-gpa') {
      value = (personalDetails['pf-gpa'] || edu0.gpa || '8.70').trim();
    } else if (bestMatch.pfId === 'pf-gradyear') {
      value = (personalDetails['pf-gradyear'] || edu0.graduationYear || edu0.year || '2026').trim();
    } else if (bestMatch.pfId === '__start_year') {
      const gradYearNum = parseInt(personalDetails['pf-gradyear'] || edu0.graduationYear || '2026', 10);
      value = edu0.startYear ? String(edu0.startYear) : (gradYearNum ? String(gradYearNum - 5) : '2021');
    } else if (bestMatch.pfId === '__start_month') {
      value = edu0.startMonth || 'Aug';
    } else if (bestMatch.pfId === '__grad_month') {
      value = edu0.endMonth || edu0.gradMonth || 'May';
    } else if (bestMatch.pfId === '__experience') {
      value = (personalDetails['pf-experience'] || '').trim();
      if (!value) {
        value = experiences.length > 0 ? `${experiences.length} Year${experiences.length > 1 ? 's' : ''}` : 'Fresher';
      }
    } else if (bestMatch.pfId === '__fullname') {
      if (/\b(?:company|employer|organization|organisation|firm|workplace|institution|school|college|university|project|file|reference|manager)\b/i.test(label)) {
        return null;
      }
      const first = (personalDetails['pf-firstname'] || '').trim();
      const last = (personalDetails['pf-lastname'] || '').trim();
      value = [first, last].filter(Boolean).join(' ');
    } else if (bestMatch.pfId === '__city') {
      value = (personalDetails['pf-current-location'] || 'Bengaluru').trim();
    } else if (bestMatch.pfId === '__state') {
      value = 'Karnataka';
    } else if (bestMatch.pfId === '__pincode') {
      const addr = personalDetails['pf-address'] || '';
      const pinMatch = addr.match(/\b\d{6}\b/) || addr.match(/\b\d{5}\b/);
      value = pinMatch ? pinMatch[0] : '560060';
    } else if (bestMatch.pfId === '__country') {
      value = 'India';
    } else if (bestMatch.pfId === '__notice_period') {
      value = 'Immediate';
    } else if (bestMatch.pfId === '__current_company') {
      value = (experiences[0]?.company || '').trim();
      if (!value) return null;
    } else if (bestMatch.pfId === '__current_title') {
      value = (experiences[0]?.title || 'Software Engineer').trim();
    } else if (bestMatch.pfId === '__programming_languages') {
      const skills = personalDetails['pf-skills'] || '';
      const extracted = utils.extractProgrammingLanguages ? utils.extractProgrammingLanguages(skills, '') : 'JavaScript, Python';
      if (/\bwhat\s*programming\s*language\b|\bpreferred\s*(?:programming\s*)?language\b|\bprimary\s*language\b/i.test(label)) {
        value = extracted.split(',')[0].trim() || 'JavaScript';
      } else {
        value = extracted;
      }
    } else {
      value = (personalDetails[bestMatch.pfId] || '').trim();
    }

    if (!value) return null;

    // Strict Semantic Type Guards to prevent value-swapping across field types:
    const fieldType = (field.type || '').toLowerCase();
    const lowerLabel = label.toLowerCase();

    // 1. URL fields: If the field is a URL or labeled as a profile / portfolio / link, only allow valid URLs
    if (fieldType === 'url' || /\b(?:url|link|website)\b/i.test(lowerLabel) || /\b(?:linkedin|github|portfolio)\b/i.test(lowerLabel)) {
      if (typeof value === 'string' && (utils.isValidUrl ? !utils.isValidUrl(value) : !/^https?:\/\/|^(?:www\.)?[a-zA-Z0-9_\-]+\.[a-zA-Z]{2,}/i.test(value.trim()))) {
        return null;
      }
    }

    // 2. Phone / Mobile fields: Must NOT receive URLs (e.g. drive links) and must contain digits
    if (fieldType === 'tel' || /\b(?:phone|mobile|cell|contact\s*number|telephone)\b/i.test(lowerLabel)) {
      if (typeof value === 'string' && (utils.isValidPhone ? !utils.isValidPhone(value) : (/^https?:\/\//i.test(value.trim()) || /\.com\b|\/file\/d\//i.test(value) || !/\d{5,}/.test(value)))) {
        return null;
      }
    }

    // 3. Email fields: Must NOT receive URLs or phone numbers
    if (fieldType === 'email' || /\b(?:email|e-mail)\b/i.test(lowerLabel)) {
      if (typeof value === 'string' && (utils.isValidEmail ? !utils.isValidEmail(value) : (!value.includes('@') || value.includes(' ') || /^https?:\/\//i.test(value)))) {
        return null;
      }
    }

    // 4. Location fields: Must NOT receive technical skills or programming languages
    if (/\b(?:current\s*location|present\s*location|where\s*are\s*you\s*located)\b/i.test(lowerLabel)) {
      if (typeof value === 'string' && (utils.isSkillsText ? utils.isSkillsText(value) : /\b(?:node\.?js|javascript|react|python|express|mongodb|sql|java|c\+\+|html|css|api)\b/i.test(value))) {
        return null;
      }
    }

    // 5. Work experience fields: Must NOT receive university / institute names
    if (/\b(?:(?:work\s*)?experience\s*(?:in\s*years)?|years\s*of\s*experience)\b/i.test(lowerLabel)) {
      if (typeof value === 'string' && (utils.isEducationText ? utils.isEducationText(value) : /university|institute|college|school|vit\b|b\.?tech|m\.?tech/i.test(value))) {
        return null;
      }
    }

    // 6. Degree fields: Must NOT receive GPA, CGPA, grades, or percentages
    if (/\b(?:degree|qualification|highest\s*degree)\b/i.test(lowerLabel) && !/\b(?:gpa|cgpa|grade|percentage|marks)\b/i.test(lowerLabel)) {
      if (typeof value === 'string' && (utils.isGpaText ? utils.isGpaText(value) : /\b(?:cgpa|gpa|marks|percentage)\b|%/i.test(value))) {
        value = (personalDetails['pf-degree'] || edu0.degree || 'M.Tech').trim();
        if (utils.isGpaText && utils.isGpaText(value)) value = 'M.Tech';
      }
    }

    // 7. Major / Department fields: Clean leading degree prefix and reject GPA
    if (/\b(?:major|department|branch|field\s*of\s*study|speciali[sz]ation)\b/i.test(lowerLabel)) {
      if (typeof value === 'string') {
        if (utils.isGpaText && utils.isGpaText(value)) {
          value = 'Computer Science and Engineering';
        } else if (utils.cleanMajorText) {
          value = utils.cleanMajorText(value);
        }
      }
    }

    // 8. Year fields: Never allow 1970 or 0
    if (/\b(?:year|graduation\s*year|grad\s*year|passout\s*year|passing\s*year|start\s*year|from\s*year|to\s*year|end\s*year)\b/i.test(lowerLabel)) {
      if (value === '1970' || value === '0' || value === 1970 || value === 0) {
        value = (personalDetails['pf-gradyear'] || edu0.graduationYear || '2026').trim();
      }
    }

    // 9. Programming language / coding fields: Must NOT receive spoken human languages (English, Hindi, Telugu, etc.)
    if (/\b(?:programming|coding|scripting|code\s*in)\b/i.test(lowerLabel)) {
      if (typeof value === 'string' && (utils.isSpokenLanguageText ? utils.isSpokenLanguageText(value) : /\b(?:english|hindi|kannada|telugu|tamil|marathi|french|spanish|german)\b/i.test(value))) {
        const skills = personalDetails['pf-skills'] || '';
        const extracted = utils.extractProgrammingLanguages ? utils.extractProgrammingLanguages(skills, '') : 'JavaScript, Python';
        if (/\bwhat\s*programming\s*language\b|\bpreferred\s*(?:programming\s*)?language\b|\bprimary\s*language\b/i.test(lowerLabel)) {
          value = extracted.split(',')[0].trim() || 'JavaScript';
        } else {
          value = extracted;
        }
      }
    }

    // 10. Spoken language fields: Must NOT receive technical skills or programming languages
    if (/\b(?:spoken\s*languages?|natural\s*languages?|languages?\s*(?:known|spoken|you\s*speak))\b/i.test(lowerLabel)) {
      if (typeof value === 'string' && (utils.isProgrammingLanguageText ? utils.isProgrammingLanguageText(value) : /\b(?:javascript|python|java|c\+\+|node\.?js)\b/i.test(value))) {
        value = (personalDetails['pf-languages'] || 'English, Hindi').trim();
      }
    }

    // 11. Company / Employer fields: Must NEVER receive candidate's personal name!
    if (/\b(?:company|employer|organization|organisation|firm|workplace)\b/i.test(lowerLabel)) {
      const first = (personalDetails['pf-firstname'] || '').trim().toLowerCase();
      const last = (personalDetails['pf-lastname'] || '').trim().toLowerCase();
      const fullName = [first, last].filter(Boolean).join(' ');
      const valLower = String(value).trim().toLowerCase();
      if (valLower && (
        (fullName && (valLower === fullName || fullName.includes(valLower))) ||
        (first && first.length > 2 && valLower.includes(first)) ||
        (last && last.length > 2 && valLower.includes(last))
      )) {
        return null;
      }
    }

    // Handle select/radio options
    if (field.tag === 'select' || field.tag === 'radio-group') {
      if (!field.options || !field.options.length) return null;
      const lowerVal = String(value).trim().toLowerCase();
      if (!lowerVal) return null;

      const isPlaceholder = (opt) => {
        const t = String(opt.text || '').trim().toLowerCase();
        const v = String(opt.value || '').trim().toLowerCase();
        return !v || v === '0' || /^(?:select|choose|month|year|day|--select--|please select|\s*)$/i.test(t);
      };

      const validOptions = field.options.filter((o) => !isPlaceholder(o));
      const match = validOptions.find((o) => {
        const oVal = String(o.value).trim().toLowerCase();
        const oText = String(o.text).trim().toLowerCase();
        return oVal === lowerVal || oText === lowerVal;
      }) || validOptions.find((o) => {
        const oVal = String(o.value).trim().toLowerCase();
        const oText = String(o.text).trim().toLowerCase();
        return (lowerVal.length >= 3 && (oText.includes(lowerVal) || lowerVal.includes(oText)));
      });
      if (match) return { id: field.id, value: match.value, confidence: 'high' };
      return null;
    }

    return { id: field.id, value, confidence: 'high' };
  }

  root.JobFill.DirectFiller = {
    tryDirectFill
  };
})();

