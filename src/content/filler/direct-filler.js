// JobFill AI — Direct Filler Engine
(function () {
  require('../../shared/utils/utils.js');
  require('../../shared/constants/rules.js');
  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : self);
  root.JobFill = root.JobFill || {};

  function formatTextForField(text, field = {}) {
    if (!text) return '';
    const isSingleLine = field.tag === 'input' || (field.type && field.type !== 'textarea');
    let formatted = text.trim();

    if (isSingleLine) {
      // Flatten into a single cohesive paragraph without raw newlines for single-line inputs (e.g. Google Forms short answer)
      formatted = formatted.replace(/\r?\n+/g, ' ').replace(/\s+/g, ' ').trim();
    }

    if (field.maxLength && field.maxLength > 0 && formatted.length > field.maxLength) {
      let truncated = formatted.slice(0, field.maxLength);
      const lastSentence = truncated.lastIndexOf('. ');
      if (lastSentence > field.maxLength * 0.6) {
        truncated = truncated.slice(0, lastSentence + 1);
      }
      return truncated;
    }

    return formatted;
  }

  function getProjectAnswer(personalDetails = {}, structuredProfile = {}, field = {}) {
    const github = (personalDetails['pf-github'] || 'https://github.com/Vamshi7023').trim();
    const portfolio = (personalDetails['pf-portfolio'] || 'https://portfolio-vamshi-krishna.vercel.app/').trim();

    // If target element is an explicit URL input, return the portfolio or github link directly
    if (field.type === 'url') {
      return portfolio || github || 'https://github.com/Vamshi7023';
    }

    const custom = (personalDetails['pf-project'] || '').trim();
    let baseAnswer = custom;
    if (!baseAnswer) {
      baseAnswer = `Built BrowseCart, a high-performance e-commerce backend service using Node.js, Express, MongoDB, and Redis. It solves high-concurrency catalog searching and checkout performance bottlenecks. I personally architected the RESTful APIs, JWT authentication, and distributed Redis caching layer. The hardest technical problem was solving race conditions and cache invalidation during flash-sale inventory updates, which I solved using Redis distributed locks and atomic database operations. GitHub: ${github} | Portfolio: ${portfolio}`;
    }

    return formatTextForField(baseAnswer, field);
  }

  function tryDirectFill(field, personalDetails = {}, structuredProfile = {}) {
    if (field.tag === 'file' || field.type === 'file') {
      return { id: field.id, value: 'UPLOAD_RESUME', confidence: 'high' };
    }

    const label = (field.label || '').toLowerCase();
    if (!label) return null;

    const utils = root.JobFill.Utils || {};

    // 1. Dedicated handling for Project Link / Demo URL questions
    if (utils.isProjectLinkQuestion ? utils.isProjectLinkQuestion(label, field.type) : false) {
      const link = (personalDetails['pf-portfolio'] || personalDetails['pf-github'] || '').trim();
      if (link) {
        return { id: field.id, value: link, confidence: 'high' };
      }
    }

    // 2. Dedicated handling for Project / Product Built narrative & technical problem questions
    // This fills questions like: "Tell us about a project or product you built. What problem does it solve, what did you personally build, and what was the hardest technical problem you solved? Include GitHub / live-project links if available."
    if (utils.isProjectQuestion ? utils.isProjectQuestion(label) : false) {
      const projectAns = getProjectAnswer(personalDetails, structuredProfile, field);
      if (projectAns) {
        return { id: field.id, value: projectAns, confidence: 'high' };
      }
    }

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

    // Check if label matches known narrative questions that have prepared profile answers
    const isAboutSelf = /\btell\s*(?:us|me)\s*about\s*yourself\b|\bbrief\s*(?:intro|introduction|profile|bio)\b|\babout\s*(?:you|yourself)\b|\bdescribe\s*yourself\b/i.test(label);
    const isWhyHire = /\bwhy\s*(?:should\s*we\s*hire\s*you|are\s*you\s*(?:a\s*)?(?:good\s*)?fit|do\s*you\s*want\s*to\s*join)\b|\bwhy\s*(?:this\s*role|this\s*company|work\s*with\s*us|this\s*job|amber)\b|\bwhy\s*are\s*you\s*(?:interested|applying)\b/i.test(label);
    const isAiCode = /\b(?:ai[\-\s]?generated\s*code|ai\s*code|copilot|chatgpt|llm\s*code)\b.*\b(?:incorrect|wrong|bug|error|hallucinat|break)/i.test(label) || /\binstance\s*where\s*ai.*(?:incorrect|wrong|failed|bug)\b/i.test(label);
    const isCoverLetter = /\bcover\s*letter\b|\bcover\s*note\b|\bnote\s*to\s*(?:the\s*)?(?:hiring\s*manager|recruiter|employer)\b|\bbrief\s*note\b/i.test(label);
    const isStrengths = /\b(?:key\s*)?strengths?\b|\bgreatest\s*strength\b|\bweakness(?:es)?\b/i.test(label);
    const isKnownNarrative = isAboutSelf || isWhyHire || isAiCode || isCoverLetter || isStrengths;

    // Textarea fields almost always need a narrative answer -> send to AI (unless known narrative question)
    if (field.tag === 'textarea' && !isKnownNarrative) return null;

    // If label suggests essay/narrative question -> send to AI (unless known narrative or factual field or multiple-choice option field)
    const isChoiceField = field.tag === 'select' || field.tag === 'radio-group' || field.tag === 'checkbox-group' || (field.options && field.options.length > 0);
    const needsAiPatterns = root.JobFill.Rules?.NEEDS_AI_PATTERNS || [];
    if (!isKnownNarrative && !isChoiceField) {
      // Exception: known technical assessment question labels that have direct-fill rules — never block these
      const isTechAssessment = /\bbackend\s*technolog|\bfrontend\s*experience|\bhands[- ]?on\s*frontend|\brest\s*apis?\b|\bsql\b.*\b(?:relational|database|proficiency)|\b(?:relational|database|proficiency)\b.*\bsql\b|\bredis\b|\bcaching\s*technolog|\bproduction\s*debug|\bdata\s*engineering\b|\byears\b.*\bexperience\b|\bexperience\b.*\byears\b/i.test(label);
      if (!isTechAssessment) {
        for (const pat of needsAiPatterns) {
          if (pat.test(label) && !/\byears\b|\btotal\b|\bnumber\b|\bctc\b|\bsalary\b|\bstipend\b|\bcompensation\b|\bnotice\b/i.test(label)) {
            return null;
          }
        }
      }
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

    if (bestMatch.pfId === 'pf-resumelink') {
      if (field.tag === 'radio-group' || field.tag === 'select' || /\b(?:yes|no|walk[\-\s]?in|attend|office|interview|round)\b/i.test(label)) {
        return null;
      }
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
    } else if (bestMatch.pfId === '__nationality') {
      value = (personalDetails['pf-nationality'] || 'Indian').trim();
    } else if (bestMatch.pfId === '__notice_period' || bestMatch.pfId === '__immediate_joiner') {
      value = (personalDetails['pf-notice-period'] || 'Immediate').trim();
    } else if (bestMatch.pfId === '__backlogs') {
      value = (personalDetails['pf-backlogs'] || '0').trim();
    } else if (bestMatch.pfId === '__10th_marks') {
      value = (personalDetails['pf-10th-marks'] || '90%').trim();
      if (field.type === 'number') value = value.replace(/[^0-9.]/g, '') || '90';
    } else if (bestMatch.pfId === '__10th_year') {
      value = (personalDetails['pf-10th-year'] || '2019').trim();
    } else if (bestMatch.pfId === '__10th_board') {
      value = (personalDetails['pf-10th-board'] || 'CBSE').trim();
    } else if (bestMatch.pfId === '__12th_marks') {
      value = (personalDetails['pf-12th-marks'] || '88%').trim();
      if (field.type === 'number') value = value.replace(/[^0-9.]/g, '') || '88';
    } else if (bestMatch.pfId === '__12th_year') {
      value = (personalDetails['pf-12th-year'] || '2021').trim();
    } else if (bestMatch.pfId === '__12th_board') {
      value = (personalDetails['pf-12th-board'] || 'CBSE').trim();
    } else if (bestMatch.pfId === '__fresher') {
      value = 'Fresher';
    } else if (bestMatch.pfId === '__work_mode') {
      // For Yes/No radio groups (e.g. "Are you comfortable with WFO?"), pick "Yes"
      // For mode-selection radios/selects (e.g. "Remote / Hybrid / On-site"), match from stored preference
      const isYesNoGroup = field.options && field.options.length >= 2 && field.options.length <= 3 &&
        field.options.every((o) => /^(yes|no|maybe)$/i.test(String(o.text || o.value || '').trim()));
      if (isYesNoGroup) {
        value = 'Yes'; // Always comfortable with office setup
      } else {
        value = (personalDetails['pf-work-mode'] || 'Hybrid').trim();
      }
    } else if (bestMatch.pfId === '__shift_flexibility') {
      value = (personalDetails['pf-shifts'] || 'Yes').trim();
    } else if (bestMatch.pfId === '__negative_disclosure') {
      value = 'No';
    } else if (bestMatch.pfId === '__source') {
      value = 'LinkedIn';
    } else if (bestMatch.pfId === '__about_self') {
      value = (personalDetails['pf-about-self'] || '').trim();
      if (!value) {
        value = 'I am a Full Stack Developer skilled in Node.js, Express, React, and MongoDB/SQL. I build responsive web applications, secure REST APIs, and automated CI/CD pipelines with strong problem-solving and clean code practices.';
      }
      if (field.tag === 'input' && !field.maxLength) {
        value = value.replace(/\r?\n+/g, ' ').replace(/\s+/g, ' ').trim();
      }
    } else if (bestMatch.pfId === '__why_hire') {
      value = (personalDetails['pf-why-hire'] || '').trim();
      if (!value) {
        value = 'I bring strong foundations in computer science and full-stack software development, with practical experience building scalable backend APIs, Redis caching layers, and responsive React frontends. I write clean, maintainable code, learn quickly, and am ready to make immediate contributions.';
      }
      if (field.tag === 'input' && !field.maxLength) {
        value = value.replace(/\r?\n+/g, ' ').replace(/\s+/g, ' ').trim();
      }
    } else if (bestMatch.pfId === '__cover_letter') {
      const name = personalDetails['pf-firstname'] || personalDetails['pf-fullname'] || 'TK Vamshi Krishna';
      const skills = personalDetails['pf-skills'] || 'Node.js, Express, React, and SQL';
      const degree = personalDetails['pf-degree'] || 'M.Tech CSE';
      value = `Dear Hiring Team,\n\nI am writing to express my strong interest in this position. With a strong academic background in ${degree} and practical experience building scalable web applications with ${skills}, I am excited about the opportunity to contribute immediately to your team. I write clean, well-tested code and learn rapidly.\n\nThank you for your consideration.\n\nBest regards,\n${name}`;
      if (field.tag === 'input' && !field.maxLength) {
        value = value.replace(/\r?\n+/g, ' ').replace(/\s+/g, ' ').trim();
      }
    } else if (bestMatch.pfId === '__application_source') {
      value = 'LinkedIn';
    } else if (bestMatch.pfId === '__applied_before') {
      value = 'No';
    } else if (bestMatch.pfId === '__start_date') {
      // "If shortlisted, when would you be available to start?" / "What is your earliest start date?"
      const noticePeriod = (personalDetails['pf-notice-period'] || '').trim();
      if (noticePeriod && /immediate|asap|right\s*away/i.test(noticePeriod)) {
        value = 'Immediately';
      } else if (noticePeriod) {
        value = noticePeriod; // e.g. "2 weeks", "1 month"
      } else {
        value = 'Immediately'; // fresher default
      }
    } else if (bestMatch.pfId === '__education_gap') {
      value = 'No';
    } else if (bestMatch.pfId === '__service_bond') {
      value = 'No';
    } else if (bestMatch.pfId === '__strengths') {
      value = 'Strong analytical problem-solving, rapid mastery of modern frameworks and architectures, clean self-documenting code, and high ownership across backend and frontend development.';
    } else if (bestMatch.pfId === '__weaknesses') {
      value = 'I sometimes invest extra time perfecting code architecture and optimization early on, but I now focus on shipping working MVPs first and iterating based on measured performance.';
    } else if (bestMatch.pfId === '__father_name') {
      value = personalDetails['pf-father-name'] || (personalDetails['pf-lastname'] ? `${personalDetails['pf-lastname']} Sr.` : 'N/A');
    } else if (bestMatch.pfId === '__mother_name') {
      value = personalDetails['pf-mother-name'] || 'N/A';
    } else if (bestMatch.pfId === 'pf-authwork') {
      value = (personalDetails['pf-authwork'] || 'Yes').trim();
    } else if (bestMatch.pfId === 'pf-visa') {
      value = (personalDetails['pf-visa'] || 'No').trim();
    } else if (bestMatch.pfId === 'pf-gender') {
      value = (personalDetails['pf-gender'] || 'Male').trim();
    } else if (bestMatch.pfId === 'pf-in-person') {
      value = (personalDetails['pf-in-person'] || 'Yes').trim();
    } else if (bestMatch.pfId === 'pf-comfortable-location') {
      value = (personalDetails['pf-comfortable-location'] || 'Yes').trim();
    } else if (bestMatch.pfId === 'pf-stipend') {
      value = (personalDetails['pf-stipend'] || 'Negotiable').trim();
    } else if (bestMatch.pfId === 'pf-ctc') {
      value = (personalDetails['pf-ctc'] || 'Negotiable').trim();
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
    } else if (bestMatch.pfId === '__ai_code_instance') {
      value = 'I caught an AI suggestion that missed input validation middleware in an Express.js REST route. I verified the API contract in official documentation, added schema validation, and verified the fix in Postman before committing.';
      if (field.tag === 'input' && !field.maxLength) {
        value = value.replace(/\r?\n+/g, ' ').replace(/\s+/g, ' ').trim();
      }
    } else if (bestMatch.pfId === '__project' || bestMatch.pfId === 'pf-project') {
      value = getProjectAnswer(personalDetails, structuredProfile, field);
    } else if (bestMatch.pfId === '__project_link') {
      value = (personalDetails['pf-portfolio'] || personalDetails['pf-github'] || '').trim();
    } else if (bestMatch.pfId === '__backend_technologies') {
      value = 'Node.js / Python / other backend frameworks';
    } else if (bestMatch.pfId === '__rest_api_experience') {
      value = 'REST APIs with validation, authentication and error handling';
    } else if (bestMatch.pfId === '__sql_database_experience') {
      value = 'Joins, subqueries and relational data modelling';
    } else if (bestMatch.pfId === '__redis_caching_experience') {
      value = 'Yes, implemented caching with expiry and invalidation strategies';
    } else if (bestMatch.pfId === '__production_debugging') {
      value = 'Yes, using logs, metrics and tracing';
    } else if (bestMatch.pfId === '__data_engineering_experience') {
      value = '0–2 years';
    } else if (bestMatch.pfId === '__frontend_experience') {
      const exp = (personalDetails['pf-experience'] || '').trim();
      value = exp && exp !== '0' ? exp : (experiences.length > 0 ? `${experiences.length} Year${experiences.length > 1 ? 's' : ''}` : 'Fresher');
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

    // Handle select/radio/checkbox options
    if (field.tag === 'select' || field.tag === 'radio-group' || field.tag === 'checkbox-group') {
      if (!field.options || !field.options.length) return null;
      const lowerVal = String(value).trim().toLowerCase();
      if (!lowerVal) return null;

      const isPlaceholder = (opt) => {
        const t = String(opt.text || '').trim().toLowerCase();
        const v = String(opt.value || '').trim().toLowerCase();
        // Do NOT treat '0' as placeholder for questions about backlogs, arrears, or experience
        if ((v === '0' || t === '0') && /backlog|arrear|standing|experience|fresher/i.test(label)) return false;
        return !v || v === '0' || /^(?:select|choose|month|year|day|--select--|please select|\s*)$/i.test(t);
      };

      const validOptions = field.options.filter((o) => !isPlaceholder(o));

      // 1. Exact match on value or text (with or without option prefix like "B. ")
      let match = validOptions.find((o) => {
        const oVal = String(o.value || '').trim().toLowerCase();
        const oText = String(o.text || '').trim().toLowerCase();
        const cleanOText = oText.replace(/^[a-z]\.\s*/i, '').trim();
        const cleanVal = lowerVal.replace(/^[a-z]\.\s*/i, '').trim();
        return oVal === lowerVal || oText === lowerVal || cleanOText === cleanVal || cleanOText === lowerVal;
      });

      // 2. Semantic synonym matching
      if (!match) {
        if (lowerVal === 'yes') {
          match = validOptions.find((o) => {
            const t = String(o.text || o.value || '').trim().toLowerCase();
            return t === 'yes' || t.startsWith('yes') || t.includes('agree') || t.includes('true') || t.includes('willing') || t.includes('comfortable');
          });
        } else if (lowerVal === 'no') {
          match = validOptions.find((o) => {
            const t = String(o.text || o.value || '').trim().toLowerCase();
            return t === 'no' || t.startsWith('no') || t.includes('none') || t === '0' || t.includes('nil') || t.includes('never');
          });
        } else if (lowerVal === '0') {
          match = validOptions.find((o) => {
            const t = String(o.text || o.value || '').trim().toLowerCase();
            return t === '0' || t.includes('none') || t.includes('zero') || t.includes('nil') || t === 'no' || t.startsWith('no');
          });
        } else if (lowerVal === 'immediate') {
          match = validOptions.find((o) => {
            const t = String(o.text || o.value || '').trim().toLowerCase();
            return t.includes('immediate') || t.includes('0 days') || t.includes('15 days') || t.includes('< 15') || t === 'yes';
          });
        } else if (lowerVal === 'fresher' || lowerVal === '0-2 years' || lowerVal === '0–2 years' || lowerVal.includes('0-2') || lowerVal.includes('0–2')) {
          match = validOptions.find((o) => {
            const t = String(o.text || o.value || '').trim().toLowerCase().replace(/[–—]/g, '-');
            return t.includes('fresher') || t.includes('0 year') || t.includes('0-1') || t.includes('0-2') || t.includes('0 - 2') || t.includes('0 - 1') || t.includes('0 to 2') || t.includes('entry') || t.includes('less than 2') || t.includes('less than 1') || /^\s*0\s*-\s*[123]/.test(t);
          });
        } else if (lowerVal === 'hybrid') {
          match = validOptions.find((o) => {
            const t = String(o.text || o.value || '').trim().toLowerCase();
            return t.includes('hybrid') || t.includes('office') || t.includes('any') || t.includes('both');
          });
        } else if (lowerVal === 'male') {
          match = validOptions.find((o) => {
            const t = String(o.text || o.value || '').trim().toLowerCase();
            return t === 'male' || t.startsWith('male');
          });
        }
      }

      // 3. Substring matching fallback (length >= 2)
      if (!match) {
        match = validOptions.find((o) => {
          const oVal = String(o.value || '').trim().toLowerCase();
          const oText = String(o.text || '').trim().toLowerCase().replace(/^[a-z]\.\s*/i, '').trim();
          const cleanVal = lowerVal.replace(/^[a-z]\.\s*/i, '').trim();
          if (cleanVal.length >= 3 && (oText.includes(cleanVal) || cleanVal.includes(oText) || oVal.includes(cleanVal))) return true;
          // Check key multi-word overlap
          const words = cleanVal.split(/[\s,/]+/).filter((w) => w.length >= 4);
          if (words.length && words.some((w) => oText.includes(w))) return true;
          return false;
        });
      }

      if (match) return { id: field.id, value: match.value, confidence: 'high' };
      return null;
    }

    return { id: field.id, value, confidence: 'high' };
  }

  root.JobFill.DirectFiller = {
    tryDirectFill,
    getProjectAnswer,
    formatTextForField
  };
})();

module.exports = globalThis.JobFill.DirectFiller;

