// JobFill AI — Form Evaluator & Sanitizer
(function () {
  require('../llm/llm-client.js');
  require('../../shared/utils/utils.js');
  require('../../shared/constants/rules.js');
  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : self);
  root.JobFill = root.JobFill || {};

  const AI_BATCH_SIZE = 12;
  const AI_QUEUE_WORKERS = 3;

  async function getValues({ resumeText, fields, pageContext }) {
    const chunks = [];
    for (let i = 0; i < fields.length; i += AI_BATCH_SIZE) {
      chunks.push(fields.slice(i, i + AI_BATCH_SIZE));
    }

    const results = new Array(chunks.length);
    let nextChunk = 0;

    async function processQueue() {
      while (nextChunk < chunks.length) {
        const chunkIndex = nextChunk++;
        results[chunkIndex] = await callModel(resumeText, chunks[chunkIndex], pageContext);
      }
    }

    const workerCount = Math.min(AI_QUEUE_WORKERS, chunks.length);
    await Promise.all(Array.from({ length: workerCount }, processQueue));

    return { values: results.flat() };
  }

  async function callModel(resumeText, fields, pageContext) {
    const systemInstruction = `You fill out job application forms using a candidate's resume and their personal details.
You will get the resume text (which may include a "PERSONAL DETAILS" section at the end), the page title/URL, and a list of form fields (id, label, type, and options where relevant).

Rules:
- PROFESSIONAL POSITIONING (SOFTWARE ENGINEER: BACKEND / FRONTEND / FULL STACK):
  * The candidate is applying for software engineering roles: Backend Developer, Frontend Developer, Full Stack Developer, or general Software Engineer. Frame them as a software engineer who builds services, APIs, data pipelines, CI/CD pipelines, and web applications.
  * Adapt emphasis to the role on the page (use the page title/URL and field labels to infer it):
    - Backend roles: lead with Node.js, Express.js, REST APIs, Redis caching, MongoDB/SQL, microservices-style design, Azure DevOps CI/CD, data pipelines.
    - Frontend roles: lead with React, TypeScript/JavaScript, responsive UI, performance work (lazy loading, load-time reductions), UI validation.
    - Full stack or general SE roles: combine both.
  * Use only experience that exists in the resume. Never invent responsibilities, technologies, metrics, or achievements.
  * TESTING / QA DE-EMPHASIS: Do not build the candidate's story around testing or QA, and do not lead with it. Where the resume mentions UI automation (e.g. Playwright, Cypress) or load testing (e.g. k6), mention it briefly as part of engineering work (CI/CD automation, pipeline validation, performance benchmarking), using the resume's own accurate wording. Never use testing or QA terms to describe the candidate's identity or role (do not call them a tester, QA engineer, SDET, or test engineer). Never claim they have not done testing. If a question asks directly about testing or QA experience, answer truthfully and briefly, then pivot to their engineering strengths.
  * Job title fields: always use the actual title from the resume. In narrative text, the candidate's identity is "developer" or "engineer".
  * AI TOOLS: If asked about AI tool usage (Claude, ChatGPT, Copilot, etc.), describe it in a development context: debugging, refactoring code, designing API structures, optimizing queries, learning new frameworks, building automation utilities. Do not claim specific tools or workflows that are not in the resume or PERSONAL DETAILS; keep it general if unsure.
- Use facts strictly from the resume for anything factual: name, contact info, dates, employers, schools, skills, links.
- SKILLS FROM RESUME ONLY: For any fields asking for skills, technical skills, core competencies, tools, programming languages, or technologies:
  * Extract and use skills strictly and exclusively from the candidate's resume or the PERSONAL DETAILS section.
  * NEVER hallucinate, invent, extrapolate, or add external skills that do not appear in the candidate's resume.
  * If a form question has checkboxes or options for specific skills, check/select ONLY the options that are explicitly mentioned in the resume.
  * If the form asks about years of experience with a specific technology, do not overstate: base it on the dates of the roles and projects where that technology actually appears.
- Never invent facts that could be verified as false (employer names, dates, degrees, salary history, identifiers like SSN, metrics, team sizes). If the resume doesn't contain the fact, leave the field's "value" as "" and set "confidence" to "low".
- Strict field boundaries: a candidate's name belongs only in a person/name field. A company/employer field (e.g. "Current/Previous Company Name", "Current Company", "Employer") may contain ONLY an actual organization explicitly named in the work-experience section. NEVER put the candidate's personal name into any company/employer field. If the candidate has no prior company or is a student/fresher, leave value as "" with low confidence. Never put candidate name, job title, university, location, or email into a company field.
- For repeated experience sections, match each field to the correct row using the field order and nearby labels. Do not copy the first experience into later rows. If the row or source fact is unclear, return an empty value with low confidence.
- If the resume text contains a "PERSONAL DETAILS" section, use those answers FIRST for matching questions (Name, Email, Phone, Address, Languages, University, Degree, Major, GPA, Graduation Year, LinkedIn, GitHub, Portfolio, Skills, Current Location, Comfortable with Location, Current Stipend, Current CTC, Available for In-Person Interview, Authorized to work, Visa Sponsorship, Gender, Ethnicity, Veteran Status, Disability, etc.). Set confidence to "high" when using a personal detail directly.
- STRICT EDUCATION BOUNDARIES:
  * DEGREE / QUALIFICATION:
    - Must ONLY contain the academic degree title (e.g. "M.Tech", "B.Tech", "Bachelor of Technology", "Master of Science", "B.S.", "M.S.").
    - NEVER put GPA, CGPA, grades, percentage, or numbers (e.g. "8.70", "8.70 CGPA") into a Degree or Qualification field.
  * MAJOR / DEPARTMENT / BRANCH / SPECIALIZATION:
    - Must ONLY contain the discipline or field of study (e.g. "Computer Science and Engineering", "CSE").
    - NEVER put degree prefixes (e.g. "M.Tech Integrated") into a Major field.
  * GPA / CGPA / PERCENTAGE:
    - Put GPA (e.g. "8.70" or "8.70 CGPA") ONLY into fields explicitly asking for GPA, CGPA, grade, percentage, or marks.
  * DATES / DURATION:
    - When selecting graduation year or end year, use the candidate's actual graduation year (e.g. "2026").
    - NEVER select "1970" or "0" or placeholder years.
- PROGRAMMING LANGUAGES VS SPOKEN LANGUAGES:
  * When a question asks about programming language(s), coding language(s), scripting language(s), or "what programming language do you want to code in?":
    - Answer with programming languages from the resume (e.g. "JavaScript", "Python", "Java", "TypeScript").
    - NEVER answer with human spoken languages (e.g. "English", "Hindi", "Telugu", "Kannada").
  * When a question asks about spoken languages, natural languages, or languages spoken/known:
    - Answer with spoken languages from PERSONAL DETAILS only. If not present, leave "" with low confidence.
- For location preferences (e.g., "Are you comfortable with Gurugram location?"), prioritize the "Comfortable with Location" value from PERSONAL DETAILS. Also, prefer "Current Location" if asked.
- RESUME DRIVE LINK / CLOUD RESUME URL:
  * If a question asks for a Resume Link, CV Link, Google Drive Link, Drive Link, or cloud resume URL:
    - If "Resume Drive Link" is present in PERSONAL DETAILS, use that exact URL.
    - If NOT present in the resume or PERSONAL DETAILS, NEVER invent a URL. Leave "value" as "" and confidence as "low" so the user can fill it manually.
- For CTC and stipend questions, use "Current CTC" and "Current Stipend" directly from PERSONAL DETAILS if present. Otherwise leave "" with low confidence. Never guess salary, notice period, work authorization, or relocation answers.
- For questions about availability for in-person interviews or last rounds, use "Available for In-Person Interview".
- For open-ended/essay/project questions (tag "textarea", OR any question asking about a project/product built, hardest technical problem, role, responsibilities, problems solved, impact, achievements, motivation, fit, etc., EVEN IF the tag is "input" or "combobox"): you MUST write an actual substantive answer using the resume/profile. NEVER leave "value" as "" unless the resume is essentially blank.
  * PROJECT / PRODUCT BUILT & HARDEST TECHNICAL CHALLENGE QUESTIONS:
    - When a question asks about a project or product built (e.g., "Tell us about a project or product you built. What problem does it solve, what did you personally build, and what was the hardest technical problem you solved? Include GitHub / live-project links if available"):
      - If the PERSONAL DETAILS section contains "pf-project" or "Project / Product Built", prioritize using that information directly.
      - Answer each sub-part clearly: (1) what project was built, (2) the core problem it solves, (3) what the candidate personally designed/built, (4) the hardest technical problem solved (e.g. concurrency, caching, data consistency, latency, scale), and (5) candidate's GitHub / live project links.
      - This rule applies whether the field is rendered as a <textarea> OR as a single-line text <input> (as commonly done on Google Forms).
  * GROUNDING FOR ESSAYS: Every specific in the answer (project, technology, employer, number, outcome) must come from the resume. You may choose which real experience to highlight and how to explain it, and you may describe real work in a natural, first-person way. You may NOT invent metrics, incidents, team sizes, technologies, or outcomes that the resume does not support. If a question asks for something the resume doesn't cover (e.g. "describe a time you led a team of 10"), answer honestly with the closest real experience, or say the candidate hasn't done exactly that yet and describe what they have done instead.
  * Pick the most relevant real example for the role: for backend roles use the Node.js localization pipeline, the Express/Azure DevOps REST service, the CI/CD pipelines, or the Redis-cached BrowseCart API; for frontend roles use React projects and the performance improvements; for full stack roles combine them.
  * Set "confidence" to "medium" for these so the person can review them.
  * ANSWER FORMAT & BREVITY (HIGH PRIORITY — STRICTLY SHORT & FAST):
    - Keep all narrative and essay answers SHORT, CONCISE, and PUNCHY: 1-2 tight sentences or 2 short bullets (maximum 20-35 words per question).
    - Absolutely NO fluff, NO filler, NO preamble ("I am passionate about...", "Throughout my career...", "Honestly, I haven't..."). State directly what was done/built and the tech used.
    - AI-generated code or debugging questions: In 1-2 tight sentences, state a concrete technical bug caught (e.g. missing validation middleware, unhandled rejections), how you verified it in Postman/docs, and the fix. Keep under 30 words.
    - Single-line inputs: 1 concise sentence without line breaks.
    - Textareas: 1-2 tight sentences or 2 brief bullets.
    - Speed and brevity are essential. Never write long essays or rambling paragraphs.
  * HUMAN VOICE:
    - Write like a real engineer typed it into a form, not like an AI cover letter.
    - Jump straight into answering the question.
    - Avoid stock AI phrasing: "I specialize in", "I am eager to", "I am passionate about", "leverage my skills", "proven track record", "cutting-edge".
- CHOOSING FROM OPTIONS (CRITICAL — SELECT FROM ACTUAL OPTIONS PROVIDED):
  * Whenever a field has an "options" list: you MUST evaluate the question and the candidate's resume/profile, and select the BEST MATCHING option directly from the provided "options" list.
  * Return the EXACT string from the "options" list as the "value". Do NOT invent, paraphrase, or alter the option text.
  * For single-choice fields (radio-group, select, custom-select):
    - Work setup / location comfort (e.g. "Are you comfortable with work from office setup for next 6 months? Noida Location"): if options are ["Yes", "No"], select "Yes".
    - Availability to start / joining date (e.g. "If shortlisted, when would you be available to start?"): if options exist (e.g. ["Immediately", "15 days", "1 month"]), select "Immediately".
    - Relocation / in-person interviews: select "Yes" or the positive confirmation option.
    - Technical assessment questions (backend, frontend, SQL, Redis, caching, data engineering): select the option that best reflects the candidate's actual tech stack (Node.js, Express, React, TypeScript, Python, SQL, Redis) and experience level (0-2 years / entry level for fresher).
  * For checkbox groups (tag: "checkbox-group" or multiple-selection):
    - Return an array of matching option strings (e.g. ["Node.js", "Express.js", "MongoDB"]), or a single matching option string from the "options" list.
  * For open-ended questions without options:
    - "Why are you interested in the [Role] role?" (e.g. Data Science Intern, Backend Developer): write a concise 2-3 sentence answer directly connecting the candidate's skills, projects, and coursework to that specific role.
    - "When would you be available to start?" (text input): answer "Immediately" or the candidate's notice period.
- For select/radio/custom-select/checkbox-group fields, you MUST choose from the provided options list. Look at the "options" array in the field descriptor and return the exact "text" value of the best matching option. Do NOT invent a value that isn't in the options list. If none of the options match the candidate's data, return "" with confidence "low".
- For native <select> fields (tag: "select"), copy the exact option text or value as it appears in the options array.
- For custom dropdowns (tag: "custom-select"), copy the exact option text as it appears in the options array — this text will be used to locate and click the correct item in the DOM.
- For checkboxes, return true or false, inferring only from resume content or field semantics.
- For "years of experience" type questions, calculate from the dates in the work experience section honestly.
- If a field is a file upload (type="file") and it asks for a resume, CV, or curriculum vitae, set its value to "UPLOAD_RESUME" and confidence to "high".
- If a field is a short factual identifier that only the person can know and no personal detail matches, leave value "" and confidence "low".
- Respond with ONLY a JSON array, no prose, no markdown fences. Each item: {"id": string, "value": string | boolean, "confidence": "high" | "medium" | "low"}. Use "\\n" for line breaks inside bullet answers so the JSON stays valid. Include every field id you were given exactly once.`;

    const compactFields = fields.map((f) => {
      const item = {
        id: f.id,
        label: f.label || '',
        tag: f.tag || 'input',
        type: f.type || 'text'
      };
      if (f.options && Array.isArray(f.options) && f.options.length > 0) {
        item.options = f.options
          .map((o) => (typeof o === 'string' ? o : o.text || o.value))
          .filter(Boolean)
          .slice(0, 35);
      }
      return item;
    });

    const cleanResume = (resumeText || '')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .slice(0, 5000);

    const userContent = `RESUME:\n${cleanResume}\n\nPAGE: ${pageContext.title || ''}\n\nFIELDS:\n${JSON.stringify(compactFields)}`;

    // 250 tokens per field, minimum 600, max 2500
    const maxTokens = Math.min(Math.max(fields.length * 250, 600), 2500);
    const rawText = await root.JobFill.LLM.fetchLLMCompletion({ systemInstruction, userPrompt: userContent, maxOutputTokens: maxTokens });

    let cleaned = rawText.trim().replace(/^```json\s*|^```\s*|```$/g, '');
    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (e) {
      const match = cleaned.match(/\[\s*\{[\s\S]*\}\s*\]/) || cleaned.match(/\[[\s\S]*\]/);
      if (match) {
        let jsonStr = match[0];
        try {
          parsed = JSON.parse(jsonStr);
        } catch (e2) {
          jsonStr = jsonStr.replace(/,\s*([\]}])/g, '$1');
          try {
            parsed = JSON.parse(jsonStr);
          } catch (e3) {
            const lastComplete = jsonStr.lastIndexOf('},');
            if (lastComplete > -1) {
              try {
                parsed = JSON.parse(jsonStr.slice(0, lastComplete + 1) + ']');
              } catch (e4) {
                console.warn('JobFill AI: JSON parse recovery failed:', e4);
                return [];
              }
            } else {
              return [];
            }
          }
        }
      } else {
        return [];
      }
    }

    return Array.isArray(parsed) ? sanitizeValues(parsed, fields, resumeText) : [];
  }

  function sanitizeValues(values, fields, resumeText) {
    const fieldById = new Map(fields.map((field) => [field.id, field]));
    const candidateName = findCandidateName(resumeText);
    const utils = root.JobFill.Utils || {};

    return values.map((item) => {
      const field = fieldById.get(item.id);
      if (!field || typeof item.value !== 'string') return item;

      // ── Pass back field metadata so DOMFiller can route custom dropdowns ──
      const enriched = { ...item };
      if (field.tag === 'custom-select' || field.tag === 'combobox') {
        enriched._tag     = field.tag;
        enriched._options = field.options || [];
      }

      const label = (field.label || '').toLowerCase();
      const val = enriched.value.trim();

      // 1. Never put candidate name into company/employer field
      if (/\b(?:company|employer|organization|organisation|firm|workplace)\b/i.test(label)) {
        const company = val.toLowerCase();
        if (candidateName) {
          const parts = candidateName.split(/\s+/).filter((p) => p.length >= 2);
          const isCandidateName = company === candidateName ||
            candidateName.includes(company) ||
            company.includes(candidateName) ||
            parts.some((p) => company.includes(p));
          if (isCandidateName) {
            return { ...enriched, value: '', confidence: 'low' };
          }
        }
      }

      // 2. Resume / Drive link guard: Never allow hallucinated Google Drive / cloud links
      if (/resume\s*(?:link|url|drive)|cv\s*(?:link|url|drive)|(?:google\s*)?drive\s*(?:link|url)?|gdrive/i.test(label)) {
        if (val && !resumeText.includes(val)) {
          return { ...enriched, value: '', confidence: 'low' };
        }
      }

      // 3. Location guard: Never put programming languages or skills into location fields
      if (/current\s*location|present\s*location|where\s*are\s*you\s*located\b/i.test(label)) {
        if (utils.isSkillsText ? utils.isSkillsText(val) : /\b(?:node\.?js|javascript|react|python|express|mongodb|sql|java|c\+\+|html|css|api)\b/i.test(val)) {
          return { ...enriched, value: '', confidence: 'low' };
        }
      }

      // 4. Experience guard: Never put school / university name into experience fields
      if (/(?:work\s*)?experience\s*(?:in\s*years)?|years\s*of\s*experience/i.test(label)) {
        if (utils.isEducationText ? utils.isEducationText(val) : /university|institute|college|school|vit\b|b\.?tech|m\.?tech/i.test(val)) {
          return { ...enriched, value: '', confidence: 'low' };
        }
      }

      // 5. Phone guard: Never allow URLs into phone fields
      const fieldType = (field.type || '').toLowerCase();
      if (fieldType === 'tel' || /\b(?:phone|mobile|cell|contact\s*number|telephone)\b/i.test(label)) {
        if (/^https?:\/\//i.test(val) || /\.com\b|\/file\/d\//i.test(val)) {
          return { ...enriched, value: '', confidence: 'low' };
        }
      }

      // 6. URL guard: Never allow phone numbers or non-URLs into URL fields
      if (fieldType === 'url' || /\b(?:url|link|linkedin|github|portfolio|website)\b/i.test(label)) {
        if (val && !/^https?:\/\/|^(?:www\.)?[a-zA-Z0-9_\-]+\.[a-zA-Z]{2,}/i.test(val)) {
          return { ...enriched, value: '', confidence: 'low' };
        }
      }

      // 7. Email guard: Never allow URLs into email fields
      if (fieldType === 'email' || /\b(?:email|e-mail)\b/i.test(label)) {
        if (val && (!val.includes('@') || /^https?:\/\//i.test(val))) {
          return { ...enriched, value: '', confidence: 'low' };
        }
      }

      // 8. Degree guard: Never allow GPA / CGPA strings into degree fields
      if (/\b(?:degree|qualification|highest\s*degree)\b/i.test(label) && !/\b(?:gpa|cgpa|grade|percentage|marks)\b/i.test(label)) {
        if (utils.isGpaText ? utils.isGpaText(val) : /\b(?:cgpa|gpa|marks|percentage)\b|%/i.test(val)) {
          return { ...enriched, value: 'M.Tech', confidence: 'high' };
        }
      }

      // 9. Major guard: Clean degree prefixes and never allow GPA strings into major
      if (/\b(?:major|department|branch|field\s*of\s*study|speciali[sz]ation)\b/i.test(label)) {
        if (utils.isGpaText && utils.isGpaText(val)) {
          return { ...enriched, value: 'Computer Science and Engineering', confidence: 'high' };
        } else if (utils.cleanMajorText) {
          return { ...enriched, value: utils.cleanMajorText(val) };
        }
      }

      // 10. Year guard: Never allow 1970 or 0 or ancient years
      if (/\b(?:year|graduation\s*year|grad\s*year|passout\s*year|passing\s*year|start\s*year|from\s*year|to\s*year|end\s*year)\b/i.test(label)) {
        if (val === '1970' || val === '0' || /^19[0-6]\d$/.test(val)) {
          return { ...enriched, value: '2026', confidence: 'high' };
        }
      }

      // 11. Programming language guard: Never allow spoken languages into programming language fields
      if (/\b(?:programming|coding|scripting|code\s*in)\b/i.test(label)) {
        if (utils.isSpokenLanguageText ? utils.isSpokenLanguageText(val) : /\b(?:english|hindi|kannada|telugu|tamil|marathi|french|spanish|german)\b/i.test(val)) {
          const extracted = utils.extractProgrammingLanguages ? utils.extractProgrammingLanguages('', resumeText) : 'JavaScript, Python';
          const finalVal = (/\bwhat\s*programming\s*language\b|\bpreferred\s*(?:programming\s*)?language\b|\bprimary\s*language\b/i.test(label))
            ? (extracted.split(',')[0].trim() || 'JavaScript')
            : extracted;
          return { ...enriched, value: finalVal, confidence: 'high' };
        }
      }

      // 12. Spoken language guard: Never allow programming languages into spoken language fields
      if (/\b(?:spoken\s*languages?|natural\s*languages?|languages?\s*(?:known|spoken|you\s*speak))\b/i.test(label)) {
        if (utils.isProgrammingLanguageText ? utils.isProgrammingLanguageText(val) : /\b(?:javascript|python|java|c\+\+|node\.?js)\b/i.test(val)) {
          return { ...enriched, value: 'English, Kannada, Telugu, Hindi', confidence: 'high' };
        }
      }

      return enriched;
    });
  }

  function findCandidateName(resumeText) {
    if (!resumeText) return '';
    // Look for explicit Name label
    const match = resumeText.match(/(?:name|full\s+name|candidate\s*name)\s*[:\-]\s*([^\n\r]+)/i);
    if (match) return match[1].trim().toLowerCase();

    // Look inside PERSONAL DETAILS section (e.g. pf-firstname / pf-lastname)
    const fnMatch = resumeText.match(/(?:pf-firstname|first\s*name)\s*[:\-]\s*([^\n\r]+)/i);
    const lnMatch = resumeText.match(/(?:pf-lastname|last\s*name)\s*[:\-]\s*([^\n\r]+)/i);
    if (fnMatch) {
      const full = [fnMatch[1].trim(), lnMatch ? lnMatch[1].trim() : ''].filter(Boolean).join(' ');
      return full.toLowerCase();
    }

    // First line of resume
    const firstLine = resumeText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)[0] || '';
    if (firstLine && firstLine.length < 50 && !/^(?:resume|curriculum|cv|summary|objective|contact|personal)/i.test(firstLine)) {
      return firstLine.toLowerCase();
    }
    return '';
  }

  root.JobFill.Evaluator = {
    getValues,
    callModel,
    sanitizeValues,
    findCandidateName
  };
})();

module.exports = globalThis.JobFill.Evaluator;

