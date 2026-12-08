(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // src/shared/utils/utils.js
  var require_utils = __commonJS({
    "src/shared/utils/utils.js"(exports, module) {
      (function() {
        const root = typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : self;
        root.JobFill = root.JobFill || {};
        function isVisible(el) {
          if (!el) return false;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) return false;
          const style = typeof window !== "undefined" && window.getComputedStyle ? window.getComputedStyle(el) : null;
          if (style && (style.display === "none" || style.visibility === "hidden" || style.opacity === "0")) {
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
          if (!raw) return "";
          return raw.replace(/^Q(?:uestion)?\s*\d+[\s.:)\-—]+/i, "").replace(/^\d+[\s.:)\-—]+/, "").replace(/\s*\*\s*$/, "").replace(/\s*\(Required\)\s*$/i, "").replace(/\s*\[Required\]\s*$/i, "").replace(/[\s.:\-—]+$/, "").replace(/\s+/g, " ").trim();
        }
        function formatBytes(bytes) {
          if (!bytes || bytes === 0) return "0 B";
          const k = 1024;
          const sizes = ["B", "KB", "MB"];
          const i = Math.floor(Math.log(bytes) / Math.log(k));
          return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
        }
        function isValidUrl(val) {
          if (!val || typeof val !== "string") return false;
          const str = val.trim();
          return /^https?:\/\/|^(?:www\.)?[a-zA-Z0-9_\-]+\.[a-zA-Z]{2,}/i.test(str);
        }
        function isValidPhone(val) {
          if (!val || typeof val !== "string") return false;
          const str = val.trim();
          if (/^https?:\/\//i.test(str) || /\.com\b|\/file\/d\//i.test(str)) return false;
          return /\d{5,}/.test(str);
        }
        function isValidEmail(val) {
          if (!val || typeof val !== "string") return false;
          const str = val.trim();
          if (/^https?:\/\//i.test(str) || str.includes(" ")) return false;
          return str.includes("@") && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str);
        }
        function isSkillsText(val) {
          if (!val || typeof val !== "string") return false;
          return /\b(?:node\.?js|javascript|react|python|express|mongodb|sql|java|c\+\+|html|css|api)\b/i.test(val);
        }
        function isEducationText(val) {
          if (!val || typeof val !== "string") return false;
          return /university|institute|college|school|vit\b|b\.?tech|m\.?tech/i.test(val);
        }
        function isGpaText(val) {
          if (!val || typeof val !== "string") return false;
          const str = val.trim();
          if (/\b(?:cgpa|gpa|marks|percentage)\b|%/i.test(str)) return true;
          if (/^\d{1,2}(?:\.\d{1,3})?(?:\s*\/\s*(?:10|4|100))?$/.test(str)) return true;
          return false;
        }
        function cleanMajorText(val) {
          if (!val || typeof val !== "string") return "";
          let cleaned = val.trim().replace(/^(?:m\.?tech(?:\s*integrated)?|integrated\s*m\.?tech|b\.?tech|bachelor\s*(?:of\s*)?[a-z]*|master\s*(?:of\s*)?[a-z]*)\s*(?:in\s*|integrated\s*)?/i, "").replace(/^[-–—:\s]+/, "").trim();
          if (!cleaned || isGpaText(cleaned)) return "Computer Science and Engineering";
          return cleaned;
        }
        function isPlaceholderOption(text, value) {
          const t = (text || "").trim().toLowerCase();
          const v = (value || "").trim().toLowerCase();
          return !v || v === "0" || /^(?:select|choose|month|year|day|--select--|please select|\s*)$/i.test(t);
        }
        function isSpokenLanguageText(val) {
          if (!val || typeof val !== "string") return false;
          return /\b(?:english|hindi|kannada|telugu|tamil|malayalam|marathi|bengali|gujarati|punjabi|urdu|spanish|french|german|mandarin|japanese|chinese|russian|arabic|italian|portuguese)\b/i.test(val);
        }
        function isProgrammingLanguageText(val) {
          if (!val || typeof val !== "string") return false;
          return /\b(?:javascript|js|typescript|ts|python|java|c\+\+|c#|golang|go|rust|ruby|php|swift|kotlin|node\.?js|sql|html|css)\b/i.test(val);
        }
        function extractProgrammingLanguages(skillsText, resumeText) {
          const combined = `${skillsText || ""} ${resumeText || ""}`;
          const languages = [
            { name: "JavaScript", pattern: /\b(?:javascript|js)\b/i },
            { name: "TypeScript", pattern: /\b(?:typescript|ts)\b/i },
            { name: "Python", pattern: /\bpython\b/i },
            { name: "Node.js", pattern: /\bnode(?:\.js)?\b/i },
            { name: "Java", pattern: /\bjava\b(?!script)/i },
            { name: "C++", pattern: /\bc\+\+\b/i },
            { name: "Go", pattern: /\b(?:golang|go)\b/i },
            { name: "Rust", pattern: /\brust\b/i },
            { name: "SQL", pattern: /\bsql\b/i }
          ];
          const found = languages.filter((l) => l.pattern.test(combined)).map((l) => l.name);
          return found.length > 0 ? found.join(", ") : "JavaScript, Python";
        }
        function isProjectQuestion(label) {
          if (!label || typeof label !== "string") return false;
          const l = cleanLabel(label).toLowerCase();
          if (!l) return false;
          if (/\b(?:file|attachment|upload|resume|cv)\b/i.test(l) && !/\b(?:describe|details?|built|problem|solve|project)\b/i.test(l)) {
            return false;
          }
          return /\b(?:tell\s*us|describe|explain|share|give|mention)\b.*\bproject/i.test(l) || /\bproject[s]?\b.*\b(?:built|developed|created|worked\s*on|designed|shipped|live|github)/i.test(l) || /\b(?:project|product|system|application|app)\s*(?:or\s*(?:product|project)\s*)?(?:you\s*)?(?:have\s*)?(?:built|created|developed|designed|shipped|worked\s*on)\b/i.test(l) || /\b(?:1[-–—]2\s*projects?|key\s*projects?|recent\s*projects?|featured\s*projects?)\b/i.test(l) || /\bhardest\s*technical\s*(?:problem|challenge|issue)\b/i.test(l) || /\bmost\s*(?:challenging|complex|significant|proud)\s*(?:technical\s*)?(?:problem|challenge|project)\b/i.test(l) || /\bwhat\s*problem\s*does\s*(?:it|your\s*(?:project|product))\s*solve\b/i.test(l) || /\bproject\s*(?:details?|description|overview|summary)\b/i.test(l) || /\btechnical\s*(?:problem|challenge)\s*you\s*(?:solved|overcame|faced)\b/i.test(l) || /\bproduct\s*you\s*(?:personally\s*)?(?:have\s*)?built\b/i.test(l) || /\bwhat\s*did\s*you\s*(?:personally\s*)?(?:build|develop)\b/i.test(l);
        }
        function isProjectLinkQuestion(label, fieldType) {
          if (!label || typeof label !== "string") return false;
          const l = cleanLabel(label).toLowerCase();
          if (!l) return false;
          if (/\b(?:tell\s*us|describe|explain|what\s*problem|hardest|personally\s*build)\b/i.test(l)) {
            return false;
          }
          if (/\b(?:project|live|demo|deployed)\s*(?:link|url|website|demo|site)\b/i.test(l) || /\b(?:link|url)\s*(?:to|of)?\s*(?:your\s*)?(?:project|product|demo)\b/i.test(l) || /\bgithub\s*\/\s*(?:live|demo|project)\s*link\b/i.test(l) || /\bproject\s*github\s*(?:link|url)?\b/i.test(l)) {
            return true;
          }
          if (fieldType === "url" && /\bproject\b/i.test(l)) {
            return true;
          }
          return false;
        }
        function getChoiceOptionText(el) {
          if (!el) return "";
          const directAttr = el.getAttribute ? el.getAttribute("data-answer-value") || el.getAttribute("data-value") || el.getAttribute("aria-label") : null;
          if (directAttr && directAttr.trim()) return directAttr.trim();
          const gContainer = el.closest ? el.closest('.docssharedWizToggleLabeledContainer, [class*="ToggleLabeledContainer"]') : null;
          if (gContainer) {
            const content = gContainer.querySelector('.docssharedWizToggleLabeledContent, .exportLabel, .aDTYNe, [class*="ToggleLabeledContent"]');
            if (content && content.innerText && content.innerText.trim()) {
              return content.innerText.trim();
            }
          }
          const label = el.closest ? el.closest("label") : null;
          if (label && label.innerText && label.innerText.trim()) {
            return label.innerText.trim();
          }
          const parentCard = el.closest ? el.closest('.eEgANe, tr, li, [role="listitem"]') : null;
          if (parentCard) {
            const textEl = parentCard.querySelector('.aDTYNe, .exportLabel, label, span[class*="label"], [class*="Content"]');
            if (textEl && textEl.innerText && textEl.innerText.trim()) {
              return textEl.innerText.trim();
            }
          }
          return (el.innerText || el.textContent || el.value || "").trim();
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
    }
  });

  // src/shared/constants/rules.js
  var require_rules = __commonJS({
    "src/shared/constants/rules.js"(exports, module) {
      (function() {
        const root = typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : self;
        root.JobFill = root.JobFill || {};
        const PF_IDS = [
          "pf-firstname",
          "pf-lastname",
          "pf-email",
          "pf-phone",
          "pf-whatsapp",
          "pf-address",
          "pf-nationality",
          "pf-languages",
          "pf-university",
          "pf-degree",
          "pf-major",
          "pf-gpa",
          "pf-gradyear",
          "pf-10th-marks",
          "pf-10th-year",
          "pf-10th-board",
          "pf-12th-marks",
          "pf-12th-year",
          "pf-12th-board",
          "pf-backlogs",
          "pf-notice-period",
          "pf-work-mode",
          "pf-shifts",
          "pf-linkedin",
          "pf-github",
          "pf-portfolio",
          "pf-resumelink",
          "pf-skills",
          "pf-project",
          "pf-about-self",
          "pf-why-hire",
          "pf-experience",
          "pf-current-location",
          "pf-comfortable-location",
          "pf-stipend",
          "pf-ctc",
          "pf-in-person",
          "pf-authwork",
          "pf-visa",
          "pf-gender",
          "pf-ethnicity",
          "pf-veteran",
          "pf-disability"
        ];
        const PF_LABELS = {
          "pf-firstname": "First Name",
          "pf-lastname": "Last Name",
          "pf-email": "Email",
          "pf-phone": "Phone Number",
          "pf-whatsapp": "WhatsApp Number",
          "pf-address": "Address",
          "pf-nationality": "Nationality",
          "pf-languages": "Languages",
          "pf-university": "University",
          "pf-degree": "Degree",
          "pf-major": "Major",
          "pf-gpa": "GPA / College CGPA",
          "pf-gradyear": "Graduation Year",
          "pf-10th-marks": "10th Percentage / CGPA",
          "pf-10th-year": "10th Passing Year",
          "pf-10th-board": "10th Board",
          "pf-12th-marks": "12th / Diploma Percentage / CGPA",
          "pf-12th-year": "12th Passing Year",
          "pf-12th-board": "12th Board",
          "pf-backlogs": "Active Backlogs",
          "pf-notice-period": "Notice Period / Immediate Joiner",
          "pf-work-mode": "Preferred Work Mode",
          "pf-shifts": "Shift Flexibility",
          "pf-linkedin": "LinkedIn",
          "pf-github": "GitHub",
          "pf-portfolio": "Portfolio",
          "pf-resumelink": "Resume Drive Link",
          "pf-skills": "Skills",
          "pf-project": "Project / Product Built",
          "pf-about-self": "Tell Us About Yourself",
          "pf-why-hire": "Why Should We Hire You",
          "pf-experience": "Total Work Experience",
          "pf-current-location": "Current Location",
          "pf-comfortable-location": "Comfortable with Location",
          "pf-stipend": "Current Stipend",
          "pf-ctc": "Current CTC",
          "pf-in-person": "Available for In-Person Interview",
          "pf-authwork": "Authorized to work",
          "pf-visa": "Require Visa Sponsorship",
          "pf-gender": "Gender",
          "pf-ethnicity": "Ethnicity",
          "pf-veteran": "Veteran Status",
          "pf-disability": "Disability"
        };
        const DIRECT_FILL_RULES = [
          { patterns: [/\bfirst\s*name\b/i, /\bgiven\s*name\b/i, /\bforename\b/i], pfId: "pf-firstname" },
          { patterns: [/\blast\s*name\b/i, /\bsurname\b/i, /\bfamily\s*name\b/i], pfId: "pf-lastname" },
          { patterns: [/\bfull\s*name\b/i, /\byour\s*name\b/i, /\bcandidate\s*name\b/i, /\bapplicant\s*name\b/i, /\blegal\s*name\b/i], pfId: "__fullname" },
          {
            // Safe name fallback: ONLY if label doesn't contain company, employer, school, project, etc.
            patterns: [
              /^(?!.*(?:company|employer|organization|organisation|firm|workplace|institution|school|college|university|project|file|user|reference|manager|emergency|father|mother|friend)).*\bname\b/i
            ],
            pfId: "__fullname",
            priority: "low"
          },
          {
            patterns: [
              /\b(?:current|previous|present|recent|last|prior)?\s*(?:\/|\s+or\s+)?\s*(?:current|previous|present|recent|last|prior)?\s*(?:company|employer|organization|organisation|firm|workplace)\s*(?:name)?\b/i,
              /\bcompany\s*(?:name)?\b/i,
              /\bemployer\s*(?:name)?\b/i,
              /\borganization\s*(?:name)?\b/i,
              /\borganisation\s*(?:name)?\b/i,
              /\bname\s+of\s+(?:the\s+)?(?:current|previous|present|last)?\s*(?:company|employer|organization|organisation|firm)\b/i
            ],
            pfId: "__current_company"
          },
          { patterns: [/\be[\-\s]?mail\b/i, /\bemail\s*address\b/i], pfId: "pf-email" },
          { patterns: [/\bwhatsapp\s*(?:number|phone|mobile|contact)?\b/i, /\b(?:alternate|secondary|alternative|parent(?:'s)?)\s*(?:phone|mobile|number|contact)\b/i], pfId: "pf-phone" },
          { patterns: [/\bphone\b/i, /\bmobile\b/i, /\bcell\b/i, /\bcontact\s*number\b/i, /\btelephone\b/i], pfId: "pf-phone" },
          { patterns: [/\baddress\b/i, /\bstreet\b/i], pfId: "pf-address" },
          { patterns: [/\bcity\b/i, /\btown\b/i], pfId: "__city" },
          { patterns: [/\bstate\b/i, /\bprovince\b/i, /\bregion\b/i], pfId: "__state" },
          { patterns: [/\bpostal\b/i, /\bzip\b/i, /\bpin\s*code\b/i, /\bpincode\b/i], pfId: "__pincode" },
          { patterns: [/\bnationality\b/i, /\bcitizenship\b/i], pfId: "__nationality" },
          { patterns: [/^(?!.*\bcode\b).*\bcountry\b/i], pfId: "__country" },
          {
            patterns: [
              /\bspoken\s*languages?\b/i,
              /\bnatural\s*languages?\b/i,
              /\blanguages?\s*(?:known|spoken|you\s*speak)\b/i,
              /\bmother\s*tongue\b/i,
              /\bnative\s*language\b/i,
              /^(?!.*\b(?:programming|code|coding|scripting|tech(?:nical)?|computer|software|query|markup)\b).*\blanguages?\b/i
            ],
            pfId: "pf-languages"
          },
          {
            patterns: [
              /\bprogramming\s*languages?\b/i,
              /\bcoding\s*languages?\b/i,
              /\bscripting\s*languages?\b/i,
              /\blanguages?\s*(?:do\s*you\s*(?:want\s*to\s*)?(?:code|program)\s*in|you\s*(?:code|program)\s*in|for\s*coding)\b/i,
              /\b(?:what|which)\s*programming\s*language\b/i,
              /\bpreferred\s*(?:programming|coding)?\s*language\b/i
            ],
            pfId: "__programming_languages"
          },
          {
            patterns: [
              /^(?!.*\b(?:gpa|cgpa|grade|percentage|marks|year|start|end|grad)\b).*\b(?:university|college|school\s*(?:name)?|institut)/i
            ],
            pfId: "pf-university"
          },
          {
            patterns: [
              /^(?!.*\b(?:gpa|cgpa|grade|percentage|marks|year|start|end|grad)\b).*\b(?:degree|qualification|highest\s*degree|academics?\s*degree)\b/i
            ],
            pfId: "pf-degree"
          },
          {
            patterns: [
              /^(?!.*\b(?:gpa|cgpa|grade|percentage|marks|year|start|end|grad)\b).*\b(?:major|field\s*of\s*study|speciali[sz]ation|branch|department|stream|course)\b/i
            ],
            pfId: "pf-major"
          },
          // 10th / SSC specific rules (checked before generic GPA)
          {
            patterns: [
              /\b10th\s*(?:percentage|marks|cgpa|grade|score|%)\b/i,
              /\bssc\s*(?:percentage|marks|cgpa|grade|score|%)\b/i,
              /\bclass\s*x(?:th)?\s*(?:percentage|marks|cgpa|grade|score|%)\b/i,
              /\bsecondary\s*(?:school\s*)?(?:percentage|marks|cgpa|grade|score)\b/i,
              /\bmatriculation\s*(?:percentage|marks|cgpa|score)\b/i
            ],
            pfId: "__10th_marks"
          },
          {
            patterns: [
              /\b10th\s*(?:passing\s*year|year|passout\s*year|completion\s*year)\b/i,
              /\bssc\s*(?:passing\s*year|year|passout\s*year)\b/i,
              /\bclass\s*x(?:th)?\s*(?:passing\s*year|year|passout\s*year)\b/i,
              /\bmatriculation\s*year\b/i
            ],
            pfId: "__10th_year"
          },
          {
            patterns: [
              /\b10th\s*(?:board|school|institution)\b/i,
              /\bssc\s*board\b/i,
              /\bclass\s*x(?:th)?\s*board\b/i,
              /\bmatriculation\s*board\b/i
            ],
            pfId: "__10th_board"
          },
          // 12th / HSC / Diploma specific rules (checked before generic GPA)
          {
            patterns: [
              /\b12th\s*(?:percentage|marks|cgpa|grade|score|%)\b/i,
              /\bhsc\s*(?:percentage|marks|cgpa|grade|score|%)\b/i,
              /\bclass\s*xii(?:th)?\s*(?:percentage|marks|cgpa|grade|score|%)\b/i,
              /\bintermediate\s*(?:percentage|marks|cgpa|grade|score|%)\b/i,
              /\bdiploma\s*(?:percentage|marks|cgpa|grade|score|%)\b/i,
              /\bhigher\s*secondary\s*(?:percentage|marks|cgpa|grade|score)\b/i
            ],
            pfId: "__12th_marks"
          },
          {
            patterns: [
              /\b12th\s*(?:passing\s*year|year|passout\s*year|completion\s*year)\b/i,
              /\bhsc\s*(?:passing\s*year|year|passout\s*year)\b/i,
              /\bclass\s*xii(?:th)?\s*(?:passing\s*year|year|passout\s*year)\b/i,
              /\bintermediate\s*(?:passing\s*year|year|passout\s*year)\b/i,
              /\bdiploma\s*(?:passing\s*year|year|passout\s*year)\b/i
            ],
            pfId: "__12th_year"
          },
          {
            patterns: [
              /\b12th\s*(?:board|school|college|institution)\b/i,
              /\bhsc\s*board\b/i,
              /\bclass\s*xii(?:th)?\s*board\b/i,
              /\bintermediate\s*board\b/i,
              /\bdiploma\s*board\b/i
            ],
            pfId: "__12th_board"
          },
          { patterns: [/\bgpa\b/i, /\bcgpa\b/i, /\bgrade\b/i, /\bpercentage\b/i, /\bmarks\b/i], pfId: "pf-gpa" },
          { patterns: [/\bgraduation\s*year\b/i, /\byear\s*of\s*graduation\b/i, /\bgrad\s*year\b/i, /\bpassing\s*year\b/i, /\byear\s*of\s*passing\b/i, /\bpassout\s*year\b/i, /\bend\s*year\b/i, /\bto\s*year\b/i, /\bcompletion\s*year\b/i], pfId: "pf-gradyear" },
          { patterns: [/\bstart\s*year\b/i, /\bfrom\s*year\b/i, /\bbeginning\s*year\b/i, /\badmission\s*year\b/i, /\bjoining\s*year\b/i], pfId: "__start_year" },
          { patterns: [/\bstart\s*month\b/i, /\bfrom\s*month\b/i, /\bbeginning\s*month\b/i, /\bjoining\s*month\b/i], pfId: "__start_month" },
          { patterns: [/\b(?:grad(?:uation)?|end|to|completion|passing|passout)\s*month\b/i], pfId: "__grad_month" },
          // Backlogs & Academic Standing
          {
            patterns: [
              /\b(?:active\s*|standing\s*|current\s*|history\s*of\s*|live\s*)?backlogs?\b/i,
              /\barrears?\b/i,
              /\bany\s*backlog\b/i,
              /\bnumber\s*of\s*backlogs\b/i,
              /\bdo\s*you\s*have\s*(?:any\s*)?(?:active\s*)?backlogs?\b/i,
              /\bstanding\s*arrears?\b/i
            ],
            pfId: "__backlogs"
          },
          // Immediate Joiner / Availability
          {
            patterns: [
              /\bimmediate\s*(?:joiner|joining)\b/i,
              /\bcan\s*you\s*join\s*immediately\b/i,
              /\bavailable\s*(?:to|for)\s*immediate\s*join/i,
              /\bare\s*you\s*(?:an?\s*)?immediate\s*joiner\b/i,
              /\bready\s*to\s*join\s*immediately\b/i,
              /\bnotice\s*period\b/i,
              /\bhow\s*soon.*join\b/i,
              /\bearliest\s*start\b/i,
              /\bavailability\s*(?:to\s*join)?\b/i
            ],
            pfId: "__immediate_joiner"
          },
          // Fresher / Experience Status
          {
            patterns: [
              /\bare\s*you\s*(?:a\s*)?fresher\b/i,
              /\bfresher\s*(?:or\s*experienced|\/experienced)?\b/i,
              /\bstatus\s*(?:fresher\s*or\s*experienced)?\b/i
            ],
            pfId: "__fresher"
          },
          // Work Mode & Relocation Preferences / Office Comfort (Yes/No or mode)
          {
            patterns: [
              /\bwork\s*(?:mode|preference|location\s*preference)\b/i,
              /\bpreferred\s*work\s*mode\b/i,
              /\bmode\s*of\s*work\b/i,
              /\bwork\s*from\s*(?:office|home|hybrid)\b/i,
              /\bwilling\s*to\s*work\s*from\s*(?:office|bangalore|bengaluru|gurugram|delhi|hyderabad|mumbai|pune|noida)\b/i,
              /\bcomfortable\s*with\s*(?:work\s*from\s*office|office\s*setup|wfo|on[- ]?site)\b/i,
              /\bok\s*(?:to\s*)?work\s*from\s*office\b/i
            ],
            pfId: "__work_mode"
          },
          // Shift Flexibility
          {
            patterns: [
              /\bshift\s*(?:preference|timings?|flexibility)\b/i,
              /\b(?:night|rotational|day)\s*shifts?\b/i,
              /\bcomfortable\s*with\s*(?:night|rotational)\s*shifts?\b/i,
              /\bready\s*to\s*work\s*in\s*shifts?\b/i,
              /\bflexible\s*with\s*shifts?\b/i
            ],
            pfId: "__shift_flexibility"
          },
          // Negative disclosures / compliance / background
          {
            patterns: [
              /\bcriminal\s*(?:record|case|history|conviction|background)\b/i,
              /\bdisciplinary\s*action\b/i,
              /\bany\s*(?:pending\s*)?legal\s*(?:cases?|action)\b/i,
              /\bany\s*relatives?\s*(?:currently\s*)?working\b/i,
              /\bconflict\s*of\s*interest\b/i,
              /\bany\s*medical\s*condition\b/i,
              /\bterminated\s*(?:from\s*previous\s*job)?\b/i,
              /\bbond\s*(?:obligation|agreement)\b/i
            ],
            pfId: "__negative_disclosure"
          },
          // Source of application
          {
            patterns: [
              /\bhow\s*did\s*you\s*hear\s*about\s*(?:us|this\s*role|this\s*opening|this\s*job|opportunity|vacancy)\b/i,
              /\bsource\s*of\s*(?:application|job|opening)\b/i,
              /\bwhere\s*did\s*you\s*(?:find|see)\s*this\s*job\b/i
            ],
            pfId: "__source"
          },
          // Tell Us About Yourself / Summary
          {
            patterns: [
              /\btell\s*(?:us|me)\s*about\s*yourself\b/i,
              /\bbrief\s*(?:intro|introduction|profile|bio)\b/i,
              /\bprofessional\s*summary\b/i,
              /\babout\s*(?:you|yourself)\b/i,
              /\bdescribe\s*yourself\b/i
            ],
            pfId: "__about_self"
          },
          // Why Should We Hire You / Fit / Interest in Company
          {
            patterns: [
              /\bwhy\s*(?:should\s*we\s*hire\s*you|are\s*you\s*(?:a\s*)?(?:good\s*)?fit|do\s*you\s*want\s*to\s*join)\b/i,
              /\bwhy\s*(?:this\s*role|this\s*company|work\s*with\s*us|this\s*job|join\s*us|amber)\b/i,
              /\bwhat\s*makes\s*you\s*(?:a\s*)?(?:good\s*)?candidate\b/i,
              /\bwhy\s*are\s*you\s*(?:interested|applying)\b/i,
              /\binterest\s*in\s*(?:this\s*)?(?:role|position|company|amber)\b/i,
              /\bwhat\s*(?:attracts|attracted)\s*you\b/i
            ],
            pfId: "__why_hire"
          },
          // Cover Letter / Application Note / Note to Hiring Manager
          {
            patterns: [
              /\bcover\s*letter\b/i,
              /\bcover\s*note\b/i,
              /\bnote\s*to\s*(?:the\s*)?(?:hiring\s*manager|recruiter|employer)\b/i,
              /\bapplication\s*note\b/i,
              /\bbrief\s*note\b/i
            ],
            pfId: "__cover_letter"
          },
          // How did you hear about us / Application Source
          {
            patterns: [
              /\bhow\s*did\s*you\s*(?:hear|find|learn)\s*about\s*(?:us|this|the\s*job|the\s*position|this\s*role|amber)\b/i,
              /\bwhere\s*did\s*you\s*hear\s*about\b/i,
              /\bsource\s*(?:of\s*application|of\s*hire|of\s*job)?\b/i,
              /\bjob\s*source\b/i,
              /\breferral\s*source\b/i
            ],
            pfId: "__application_source"
          },
          // Previously Applied / Worked with us before
          {
            patterns: [
              /\bhave\s*you\s*(?:previously\s*)?applied\s*(?:to\s*us|before|with\s*us|at\s*amber)?\b/i,
              /\bpreviously\s*applied\b/i,
              /\bworked\s*(?:with|at|for)\s*(?:us|this\s*company|amber)\s*before\b/i,
              /\bformer\s*employee\b/i
            ],
            pfId: "__applied_before"
          },
          // Earliest Start Date / Date of Joining / Availability to Start
          {
            patterns: [
              /\b(?:earliest|expected)?\s*(?:start\s*date|date\s*of\s*joining|doj)\b/i,
              /\bwhen\s*can\s*you\s*(?:start|join)\b/i,
              /\bavailability\s*to\s*join\b/i,
              /\bwhen\s*would\s*you\s*be\s*available\s*to\s*start\b/i,
              /\bwhen\s*(?:can|could|would)\s*you\s*(?:start|join|be\s*available)\b/i,
              /\bif\s*shortlisted.*(?:start|join|available)\b/i,
              /\b(?:available|availability)\s*to\s*(?:start|join|begin)\b/i,
              /\bexpected\s*(?:joining|start)\s*(?:date|time|period)\b/i
            ],
            pfId: "__start_date"
          },
          // Education gap / Career break
          {
            patterns: [
              /\b(?:any\s*)?(?:education|academic|career|employment)?\s*gaps?\b/i,
              /\bbreak\s*in\s*(?:studies|education|career)\b/i
            ],
            pfId: "__education_gap"
          },
          // Service Bond / Employment Agreement
          {
            patterns: [
              /\b(?:service\s*)?bond\b/i,
              /\bemployment\s*agreement\b/i,
              /\bactive\s*contractual\s*obligations?\b/i
            ],
            pfId: "__service_bond"
          },
          // Strengths & Weaknesses
          {
            patterns: [/\b(?:key\s*)?strengths?\b/i, /\bgreatest\s*strength\b/i],
            pfId: "__strengths"
          },
          {
            patterns: [/\bweakness(?:es)?\b/i, /\bareas?\s*for\s*improvement\b/i],
            pfId: "__weaknesses"
          },
          // Father's & Mother's Name
          {
            patterns: [/\bfather(?:'s)?\s*name\b/i],
            pfId: "__father_name"
          },
          {
            patterns: [/\bmother(?:'s)?\s*name\b/i],
            pfId: "__mother_name"
          },
          // In-Person Interview / Walk-In Drive Availability (priority over drive links)
          {
            patterns: [
              /\bwalk[\-\s]?in\s*(?:drive|interview|round|hiring)?\b/i,
              /\bavailable\s*(?:to\s*attend\s*)?(?:the\s*)?(?:walk[\-\s]?in|in[\-\s]?person\s*drive)\b/i,
              /\battend\s*(?:the\s*)?walk[\-\s]?in\b/i,
              /\bin[\-\s]?person\s*(?:interview|drive|round)\b/i,
              /\bavailable.*interview\b/i,
              /\bface\s*to\s*face\b/i
            ],
            pfId: "pf-in-person"
          },
          // AI Code / AI Tool Experience / Debugging instances
          {
            patterns: [
              /\b(?:ai[\-\s]?generated\s*code|ai\s*code|copilot|chatgpt|llm\s*code)\b.*\b(?:incorrect|wrong|bug|error|hallucinat|break)/i,
              /\binstance\s*where\s*ai.*(?:incorrect|wrong|failed|bug)\b/i,
              /\bhow\s*(?:did|do)\s*you\s*(?:identify|catch|debug|fix)\s*(?:it|ai\s*code)\b/i
            ],
            pfId: "__ai_code_instance"
          },
          { patterns: [/\blinkedin\b/i], pfId: "pf-linkedin" },
          { patterns: [/\bgithub\b/i], pfId: "pf-github" },
          { patterns: [/\bportfolio\b/i, /\bpersonal\s*website\b/i, /\bpersonal\s*site\b/i], pfId: "pf-portfolio" },
          {
            patterns: [
              /\b(?:google\s*drive|gdrive)\s*(?:link|url)?\b/i,
              /\bdrive\s*(?:link|url)\b/i,
              /\bresume\s*(?:link|url|drive|file\s*link)\b/i,
              /\bcv\s*(?:link|url|drive)\b/i,
              /\blink\s*(to|of)?\s*(your\s*)?(?:resume|cv)\b/i,
              /\b(?:resume|cv)\s*(?:link|url|drive)\b/i,
              /\bportfolio\s*\/\s*resume\s*link\b/i,
              /\battach\s*(your\s*)?resume\s*(?:via\s*)?(?:drive|link)\b/i,
              /\bcloud\s*resume\b/i
            ],
            pfId: "pf-resumelink"
          },
          // ── Technical Multiple-Choice Assessment Questions ──
          {
            patterns: [
              /\b(?:which\s*)?backend\s*technologies\b/i,
              /\bbackend\s*(?:technolog|framework|stack)\s*(?:have\s*you\s*worked|do\s*you\s*use)\b/i,
              /\bprimary\s*backend\b/i
            ],
            pfId: "__backend_technologies"
          },
          {
            patterns: [
              /\brest\s*apis?\b.*\b(?:experience|rate|design|develop)/i,
              /\b(?:experience|rate)\b.*\brest\s*apis?\b/i,
              /\bdeveloping\s*rest\s*apis?\b/i
            ],
            pfId: "__rest_api_experience"
          },
          {
            patterns: [
              /\b(?:experience\s*with\s*)?sql\b.*\brelational\s*database/i,
              /\bproficiency\s*in\s*(?:python\s*(?:and|&)\s*)?sql\b/i,
              /\bsql\s*(?:and|&)\s*relational\s*databases?\b/i,
              /\bhow\s*strong\s*is\s*your\s*experience\s*with\s*sql\b/i
            ],
            pfId: "__sql_database_experience"
          },
          {
            patterns: [
              /\bworked\s*with\s*redis\b/i,
              /\bredis\s*(?:or\s*any\s*other)?\s*caching\b/i,
              /\bcaching\s*technolog(?:y|ies)\b/i,
              /\bexperience\s*(?:with|in)\s*redis\b/i
            ],
            pfId: "__redis_caching_experience"
          },
          {
            patterns: [
              /\bproduction\s*debugging\b/i,
              /\bdebugging\s*(?:and|&)\s*performance\s*optimization\b/i,
              /\bperformance\s*optimization\s*(?:and|&)\s*debugging\b/i,
              /\bworked\s*on\s*production\s*debugging\b/i
            ],
            pfId: "__production_debugging"
          },
          {
            patterns: [
              /\bexperience\s*(?:do\s*you\s*have\s*)?in\s*data\s*engineering\b/i,
              /\byears\s*of\s*experience\s*in\s*data\s*engineering\b/i,
              /\bdata\s*engineering\s*experience\b/i
            ],
            pfId: "__data_engineering_experience"
          },
          {
            patterns: [
              /\b(?:total\s*(?:hands[- ]?on\s*)?)?frontend\s*experience\b/i,
              /\bexperience\s*(?:in|with)?\s*frontend\b/i,
              /\bfrontend\s*(?:development\s*)?experience\b/i
            ],
            pfId: "__frontend_experience"
          },
          {
            patterns: [
              /\b(total\s*)?work\s*experience\s*(in\s*years)?\b/i,
              /\byears\s*of\s*(?:work\s*)?experience\b/i,
              /\btotal\s*experience\b/i,
              /\boverall\s*experience\b/i,
              /\bexperience\s*level\b/i,
              /^(?!.*(?:rest|api|sql|database|redis|cache|caching|backend|frontend|data\s*engineering)).*\bexperience\s*(in\s*years)?\b/i
            ],
            pfId: "__experience"
          },
          { patterns: [/\bcurrent\s*location\b/i, /\bpresent\s*location\b/i, /\bwhere\s*are\s*you\s*located\b/i], pfId: "pf-current-location" },
          { patterns: [/\bcomfortable.*location\b/i, /\bwilling.*relocat/i, /\brelocat/i, /\bpreferred\s*location\b/i], pfId: "pf-comfortable-location" },
          { patterns: [/\bstipend\b/i, /\bexpected\s*stipend\b/i], pfId: "pf-stipend" },
          { patterns: [/\bcurrent\s*ctc\b/i, /\bcurrent\s*salary\b/i, /\bcurrent\s*compensation\b/i], pfId: "pf-ctc" },
          { patterns: [/\bexpected\s*ctc\b/i, /\bexpected\s*salary\b/i, /\bsalary\s*expectation\b/i, /\bcompensation\s*expectation\b/i], pfId: "pf-ctc" },
          { patterns: [/\bctc\b/i, /\bsalary\b/i, /\bcompensation\b/i], pfId: "pf-ctc" },
          { patterns: [/\bnotice\s*period\b/i, /\bhow\s*soon.*join\b/i, /\bearliest\s*start\b/i, /\bavailability\b/i], pfId: "__notice_period" },
          { patterns: [/\bauthori[sz]ed?\s*(to)?\s*work\b/i, /\bwork\s*authori[sz]ation\b/i, /\blegally.*work\b/i, /\beligib.*work\b/i], pfId: "pf-authwork" },
          { patterns: [/\bvisa\s*sponsor/i, /\bsponsorship\b/i], pfId: "pf-visa" },
          { patterns: [/\bgender\b/i, /\bsex\b/i], pfId: "pf-gender" },
          { patterns: [/\bethnicity\b/i, /\brace\b/i], pfId: "pf-ethnicity" },
          { patterns: [/\bveteran\b/i, /\bmilitary\b/i], pfId: "pf-veteran" },
          { patterns: [/\bdisabilit/i, /\bhandicap\b/i], pfId: "pf-disability" },
          { patterns: [/\bcurrent\s*job\s*title\b/i, /\bcurrent\s*title\b/i, /\bcurrent\s*role\b/i, /\bcurrent\s*designation\b/i, /\bdesignation\b/i], pfId: "__current_title" },
          { patterns: [/\bskills\b/i, /\bkey\s*skills\b/i, /\btechnical\s*skills\b/i], pfId: "pf-skills" },
          {
            patterns: [
              /\b(?:project|product|system|app)\s*(?:or\s*(?:product|project)\s*)?(?:you\s*)?(?:built|created|developed|designed|shipped|worked\s*on)\b/i,
              /\btell\s*(?:us|me)\s*about\s*(?:a\s*)?(?:project|product|system|feature)\b/i,
              /\bdescribe\s*(?:a|your)?\s*(?:recent|key|major|technical)?\s*(?:project|product)\b/i,
              /\bhardest\s*technical\s*(?:problem|challenge|issue)\b/i,
              /\bmost\s*(?:challenging|complex|significant|proud)\s*(?:technical\s*)?(?:problem|challenge|project)\b/i,
              /\bwhat\s*problem\s*does\s*(?:it|your\s*(?:project|product))\s*solve\b/i,
              /\bproject\s*(?:details?|description|overview|summary)\b/i,
              /\btechnical\s*(?:problem|challenge)\s*you\s*(?:solved|overcame|faced)\b/i,
              /\bproduct\s*you\s*(?:personally\s*)?built\b/i,
              /\bshare\s*(?:a|your)?\s*project\b/i,
              /\bwhat\s*did\s*you\s*(?:personally\s*)?build\b/i
            ],
            pfId: "__project"
          },
          {
            patterns: [
              /\b(?:project|live|demo|deployed)\s*(?:link|url|website|demo|site)\b/i,
              /\b(?:link|url)\s*(?:to|of)?\s*(?:your\s*)?(?:project|product|demo)\b/i,
              /\bgithub\s*\/\s*(?:live|demo|project)\s*link\b/i,
              /\bproject\s*github\s*(?:link|url)?\b/i
            ],
            pfId: "__project_link"
          }
        ];
        const NEEDS_AI_PATTERNS = [
          /\bwhy\b/i,
          /\bdescribe\b/i,
          /\bexplain\b/i,
          /\bsummar/i,
          /\bcover\s*letter\b/i,
          /\bmotivation\b/i,
          /\binterest\b/i,
          /\bachieve/i,
          /\baccomplish/i,
          /\bstrength/i,
          /\bweakness/i,
          /\bchalleng/i,
          /\bresponsibilit/i,
          /\bgoal/i,
          /\baspiration/i,
          /\bcontribut/i,
          /\bimpact\b/i,
          /\bwhat\s*(do|did|have|makes)/i,
          /\bhow\s*(do|did|would|have)/i,
          /\bfit\b.*\b(role|position|team)\b/i,
          /\b(role|position|team)\b.*\bfit\b/i,
          /\bexpect/i,
          /\blearning/i,
          /\bgrow/i,
          /\btell\s*(us|me)\s*(about)?\b/i,
          /\bintroduc/i,
          /\babout\s*(your)?self\b/i
        ];
        root.JobFill.Rules = {
          PF_IDS,
          PF_LABELS,
          DIRECT_FILL_RULES,
          NEEDS_AI_PATTERNS
        };
      })();
      module.exports = globalThis.JobFill.Rules;
    }
  });

  // src/content/detection/label-detector.js
  var require_label_detector = __commonJS({
    "src/content/detection/label-detector.js"(exports, module) {
      (function() {
        require_utils();
        const root = typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : self;
        root.JobFill = root.JobFill || {};
        const utils = root.JobFill.Utils || {};
        function isVisible(el) {
          return utils.isVisible ? utils.isVisible(el) : true;
        }
        function isGenericLabel(str) {
          return utils.isGenericLabel ? utils.isGenericLabel(str) : false;
        }
        function cleanLabel(raw) {
          return utils.cleanLabel ? utils.cleanLabel(raw) : (raw || "").trim();
        }
        function labelFromQuestionCard(el) {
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
          const cardSelectors = [
            '[role="listitem"]',
            "fieldset",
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
            "[jsmodel]",
            "[data-item-id]",
            ".geS5n",
            ".Qr7Oae",
            "li"
          ];
          let current = el.parentElement;
          while (current && current !== document.body && current !== document.documentElement && current.tagName !== "FORM") {
            const isCard = cardSelectors.some((sel) => current.matches(sel));
            if (isCard) {
              const interactiveInputs = current.querySelectorAll('input:not([type="hidden"]), select, textarea');
              if (interactiveInputs.length <= 2) {
                const labelEl = current.querySelector('label, [role="heading"], [class*="heading"], [class*="title"], [class*="label"], [class*="M7eMe"], .M7eMe, [jsname="r3E8ec"], [data-automation-id="questionTitle"], legend');
                if (labelEl && !labelEl.contains(el)) {
                  const text = cleanLabel(labelEl.innerText ? labelEl.innerText.trim() : "");
                  if (text && !isGenericLabel(text)) return text;
                }
              }
            }
            current = current.parentElement;
          }
          return "";
        }
        function labelFromPrecedingSibling(el) {
          let current = el;
          for (let depth = 0; depth < 3; depth++) {
            let prev = current.previousElementSibling;
            while (prev) {
              if (isVisible(prev)) {
                const candidate = prev.matches('label, [class*="label"], [class*="title"], [role="heading"], legend') ? prev : prev.querySelector('label, [class*="label"], [class*="title"], [role="heading"], legend') || prev;
                if (!candidate.querySelector('input:not([type="hidden"]), select, textarea')) {
                  const text = cleanLabel(candidate.innerText ? candidate.innerText.trim() : "");
                  if (text && text.length < 1e3 && !isGenericLabel(text)) {
                    return text;
                  }
                }
              }
              prev = prev.previousElementSibling;
            }
            if (!current.parentElement || current.parentElement === document.body || current.parentElement.tagName === "FORM") {
              break;
            }
            const parentInputs = current.parentElement.querySelectorAll('input:not([type="hidden"]), select, textarea');
            if (parentInputs.length > 2) break;
            current = current.parentElement;
          }
          return "";
        }
        function labelFromAttributes(el) {
          const rawAttrs = [
            el.getAttribute("aria-label"),
            el.placeholder,
            el.name,
            el.id
          ];
          for (const raw of rawAttrs) {
            if (!raw || typeof raw !== "string") continue;
            const cleaned = cleanLabel(
              raw.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_\-.:]+/g, " ").replace(/\b(id|input|text|txt|val|field|control|custom)\b/gi, "").trim()
            );
            if (cleaned && !isGenericLabel(cleaned)) {
              if (/linkedin|phone|mobile|cell|telephone|email|mail|resume|cv|drive|portfolio|github|website|salary|ctc|stipend|location|experience|university|college|school|degree|major|department|branch|specialization|gpa|cgpa|grade|grad|gradyear|graduation|startyear|endyear|startmonth|endmonth|fromyear|toyear|frommonth|tomonth|passout|passing|gender|address|pincode|zip/i.test(cleaned)) {
                return cleaned;
              }
            }
          }
          return "";
        }
        function guessLabelByLayout(el) {
          const elRect = el.getBoundingClientRect();
          if (elRect.width === 0 && elRect.height === 0) return "";
          const container = el.closest('form, [role="form"], [class*="form"], section, main') || document.body;
          if (!container) return "";
          const allNodes = container.querySelectorAll('label, [class*="label"], [class*="title"], [role="heading"], legend, span, p, b, strong, div');
          const candidates = [];
          for (const node of allNodes) {
            if (node.contains(el) || el.contains(node)) continue;
            if (!isVisible(node)) continue;
            if (node.querySelector('input:not([type="hidden"]), select, textarea')) continue;
            const text = node.innerText && node.innerText.trim();
            if (!text || text.length > 1e3 || isGenericLabel(text)) continue;
            const nodeRect = node.getBoundingClientRect();
            if (nodeRect.width === 0 && nodeRect.height === 0) continue;
            if (nodeRect.top > elRect.bottom - 4) continue;
            const distY = elRect.top - nodeRect.bottom;
            const distX = Math.abs(elRect.left - nodeRect.left);
            if (distY >= -10 && distY <= 180) {
              if (distX <= 220) {
                let score = (200 - distY) * 2 - distX;
                if (node.tagName === "LABEL") score += 100;
                if (node.matches('[class*="label"], [class*="title"]')) score += 50;
                candidates.push({ node, text, score });
                continue;
              }
            }
            const distLeft = elRect.left - nodeRect.right;
            const distTopAlign = Math.abs(elRect.top - nodeRect.top);
            if (distLeft >= -5 && distLeft <= 250 && distTopAlign <= 35) {
              let score = (250 - distLeft) * 1.5 - distTopAlign * 2;
              if (node.tagName === "LABEL") score += 100;
              if (node.matches('[class*="label"], [class*="title"]')) score += 50;
              candidates.push({ node, text, score });
            }
          }
          if (!candidates.length) return "";
          candidates.sort((a, b) => b.score - a.score);
          return cleanLabel(candidates[0].text);
        }
        function rawLabelFor(el) {
          const cardLabel = labelFromQuestionCard(el);
          if (cardLabel) return cardLabel;
          const labelledBy = el.getAttribute("aria-labelledby");
          if (labelledBy) {
            const parts = labelledBy.split(/\s+/).map((id) => document.getElementById(id)?.innerText?.trim()).filter(Boolean);
            if (parts.length) {
              const idParts = labelledBy.split(/\s+/);
              let foundTitle = "";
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
              const combined = cleanLabel(parts.join(" "));
              if (combined && !isGenericLabel(combined)) return combined;
            }
          }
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
          const closestLabel = el.closest("label");
          if (closestLabel) {
            const clone = closestLabel.cloneNode(true);
            clone.querySelectorAll("input,select,textarea").forEach((n) => n.remove());
            const text = cleanLabel(clone.innerText.trim());
            if (text && !isGenericLabel(text)) return text;
          }
          const siblingLabel = labelFromPrecedingSibling(el);
          if (siblingLabel) return siblingLabel;
          const ariaLabel = el.getAttribute("aria-label");
          if (ariaLabel) {
            const cleaned = cleanLabel(ariaLabel.trim());
            if (cleaned && !isGenericLabel(cleaned)) return cleaned;
          }
          const attrLabel = labelFromAttributes(el);
          if (attrLabel) return attrLabel;
          const layoutGuess = guessLabelByLayout(el);
          if (layoutGuess) {
            const cleaned = cleanLabel(layoutGuess);
            if (cleaned && !isGenericLabel(cleaned)) return cleaned;
          }
          if (el.placeholder && !isGenericLabel(el.placeholder)) {
            const cleaned = cleanLabel(el.placeholder.trim());
            if (cleaned && !isGenericLabel(cleaned)) return cleaned;
          }
          if (el.name && !isGenericLabel(el.name)) {
            const cleaned = cleanLabel(el.name.replace(/[_-]/g, " ").trim());
            if (cleaned && !isGenericLabel(cleaned)) return cleaned;
          }
          return "";
        }
        function disambiguateDateOrDurationInput(el, baseLabel) {
          if (!el || !baseLabel) return baseLabel;
          const isDuration = /\b(?:duration|period|dates?\s*(?:attended)?|dates?\s*of\s*employment|time\s*period)\b/i.test(baseLabel);
          if (!isDuration) return baseLabel;
          const rawAttrs = `${el.name || ""} ${el.id || ""} ${el.getAttribute("aria-label") || ""} ${el.placeholder || ""}`;
          if (/\b(?:start\s*year|from\s*year|beginning\s*year)\b/i.test(rawAttrs)) return "Start Year";
          if (/\b(?:start\s*month|from\s*month|beginning\s*month)\b/i.test(rawAttrs)) return "Start Month";
          if (/\b(?:grad(?:uation)?\s*year|end\s*year|to\s*year|completion\s*year|passout\s*year|passing\s*year)\b/i.test(rawAttrs)) return "Graduation Year";
          if (/\b(?:grad(?:uation)?\s*month|end\s*month|to\s*month|completion\s*month)\b/i.test(rawAttrs)) return "Graduation Month";
          const container = el.closest('[class*="duration"], [class*="period"], [class*="date"], .field-row, .form-group, fieldset, tr, div') || el.parentElement;
          if (!container) return baseLabel;
          const isMonthSelect = (sel) => {
            if (sel.tagName !== "SELECT") return false;
            const opts = Array.from(sel.options);
            return opts.some((o) => /^(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|january|february|month)$/i.test(o.textContent.trim()));
          };
          const isYearSelect = (sel) => {
            if (sel.tagName !== "SELECT") return false;
            const opts = Array.from(sel.options);
            return opts.some((o) => /^(?:19|20)\d\d$|^year$/i.test(o.textContent.trim()));
          };
          const allSelects = Array.from(container.querySelectorAll("select"));
          if (allSelects.length >= 2) {
            const monthSelects = allSelects.filter(isMonthSelect);
            const yearSelects = allSelects.filter(isYearSelect);
            if (monthSelects.includes(el)) {
              const idx = monthSelects.indexOf(el);
              return idx === 0 ? "Start Month" : "Graduation Month";
            }
            if (yearSelects.includes(el)) {
              const idx = yearSelects.indexOf(el);
              return idx === 0 ? "Start Year" : "Graduation Year";
            }
            if (allSelects.length === 4) {
              const idx = allSelects.indexOf(el);
              if (idx === 0) return "Start Month";
              if (idx === 1) return "Start Year";
              if (idx === 2) return "Graduation Month";
              if (idx === 3) return "Graduation Year";
            } else if (allSelects.length === 2) {
              const idx = allSelects.indexOf(el);
              return idx === 0 ? "Start Year" : "Graduation Year";
            }
          }
          return baseLabel;
        }
        function labelFor(el) {
          const raw = rawLabelFor(el);
          return disambiguateDateOrDurationInput(el, raw);
        }
        function findGroupLabel(group) {
          if (!group[0]) return "";
          const cardLabel = labelFromQuestionCard(group[0]);
          if (cardLabel) return cardLabel;
          const container = group[0].closest('[data-automation-id="questionItem"], .office-form-question, [class*="questionItem"], fieldset, div, li, tr, section');
          const legend = container?.querySelector('[data-automation-id="questionTitle"], .office-form-question-title, legend');
          if (legend && legend.innerText.trim()) return cleanLabel(legend.innerText.trim());
          return "";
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
    }
  });

  // src/content/detection/field-scanner.js
  var require_field_scanner = __commonJS({
    "src/content/detection/field-scanner.js"(exports, module) {
      (function() {
        require_utils();
        require_label_detector();
        const root = typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : self;
        root.JobFill = root.JobFill || {};
        const FIELD_ID_ATTR = "data-jobfill-id";
        let manualUploadElements = [];
        function isVisible(el) {
          const utils = root.JobFill.Utils || {};
          return utils.isVisible ? utils.isVisible(el) : true;
        }
        function assignId(el, counter) {
          let existingId = el.getAttribute(FIELD_ID_ATTR);
          if (existingId) return existingId;
          const clean = (el.id || el.name || el.placeholder || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24);
          const id = clean ? `jf-${clean}-${counter}` : `jf-field-${counter}`;
          el.setAttribute(FIELD_ID_ATTR, id);
          return id;
        }
        function isFieldEmpty(field) {
          if (!field) return true;
          if (field.tag === "radio-group" || field.tag === "checkbox-group") {
            const escapeId2 = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(field.id) : field.id;
            const items = document.querySelectorAll(
              `input[data-jobfill-group="${escapeId2}"], [role="radio"][data-jobfill-group="${escapeId2}"], [role="checkbox"][data-jobfill-group="${escapeId2}"]`
            );
            return !Array.from(items).some((r) => r.checked || r.getAttribute("aria-checked") === "true");
          }
          if (field.tag === "custom-select" || field.tag === "combobox") {
            const escapeId2 = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(field.id) : field.id;
            const trigger = document.querySelector(`[${FIELD_ID_ATTR}="${escapeId2}"]`);
            if (!trigger) return true;
            const filledVal = trigger.getAttribute("data-jobfill-value");
            if (filledVal) return false;
            if (trigger.tagName === "INPUT") {
              return !trigger.value || trigger.value.trim() === "";
            }
            const text = (trigger.innerText || trigger.textContent || "").trim();
            const placeholder = (field.placeholderText || "").trim();
            if (placeholder && text === placeholder) return true;
            if (!text || /^(select|choose|--|none|please select)/i.test(text)) return true;
            return false;
          }
          const escapeId = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(field.id) : field.id;
          const el = document.querySelector(`[${FIELD_ID_ATTR}="${escapeId}"]`);
          if (!el) return true;
          if (el.type === "checkbox") {
            return !el.checked;
          }
          if (el.tagName === "SELECT") {
            return !el.value || el.value === "" || el.selectedIndex <= 0;
          }
          if (el.type === "file") {
            return !el.files || el.files.length === 0;
          }
          return !el.value || el.value.trim() === "";
        }
        function extractPassiveOptions(el) {
          if (el.tagName === "SELECT") {
            return Array.from(el.options || []).map((o) => ({ value: o.value, text: (o.textContent || "").trim() })).filter((o) => o.text && !/^(?:select|choose|--|please select|\s*)$/i.test(o.text));
          }
          if (el.list && el.list.options) {
            return Array.from(el.list.options).map((o) => ({ value: o.value, text: (o.textContent || o.value || "").trim() })).filter((o) => o.text && !/^(?:select|choose|--|please select|\s*)$/i.test(o.text));
          }
          const controlsId = el.getAttribute("aria-controls") || el.getAttribute("aria-owns");
          if (controlsId) {
            const panel = document.getElementById(controlsId);
            if (panel) {
              const optionEls = Array.from(panel.querySelectorAll('[role="option"], li[data-value], li[class*="option"]'));
              if (optionEls.length) {
                return optionEls.map((opt) => {
                  const text = (opt.getAttribute("data-value") || opt.getAttribute("aria-label") || opt.textContent || "").trim();
                  const value = opt.getAttribute("data-value") || opt.getAttribute("value") || text;
                  return { value, text };
                }).filter((o) => o.text && !/^(?:select|choose|--|please select|\s*)$/i.test(o.text));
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
          const radioGroupsSeen = /* @__PURE__ */ new Set();
          const checkboxGroupsSeen = /* @__PURE__ */ new Set();
          let counter = 0;
          manualUploadElements = [];
          const uploadButtonTexts = /^(add file|upload file|upload|choose file|select file|browse)$/i;
          const uploadCandidates = Array.from(document.querySelectorAll('[role="button"], button'));
          for (const btn of uploadCandidates) {
            if (!isVisible(btn)) continue;
            const text = (btn.innerText || "").trim();
            if (!uploadButtonTexts.test(text)) continue;
            const card = btn.closest('[role="listitem"], fieldset');
            if (!card) continue;
            const label = (detector.labelFromQuestionCard ? detector.labelFromQuestionCard(btn) : "") || "File upload question";
            manualUploadElements.push({ el: btn, label });
          }
          for (const el of nodes) {
            if (el.getAttribute("role") === "radiogroup") {
              const radios = Array.from(el.querySelectorAll('[role="radio"]')).filter((r) => isVisible(r));
              if (!radios.length) continue;
              const options = radios.map((r) => {
                const text = (utils.getChoiceOptionText ? utils.getChoiceOptionText(r) : "") || (r.value || r.innerText || "").trim();
                return { value: text, text };
              }).filter((o) => o.text);
              if (!options.length) continue;
              const groupCard = el.closest('[role="listitem"], fieldset, .geS5n, .Qr7Oae') || el;
              const headingEl = groupCard.querySelector(
                'legend, [role="heading"], [class*="M7eMe"], .M7eMe, [jsname="r3E8ec"], [class*="heading"], [class*="title"], [data-automation-id="questionTitle"]'
              );
              const questionLabel = headingEl ? (headingEl.innerText || headingEl.textContent || "").trim() : "";
              const id2 = assignId(el, counter++);
              radios.forEach((r) => r.setAttribute("data-jobfill-group", id2));
              fields.push({
                id: id2,
                tag: "radio-group",
                label: questionLabel || (detector.labelFor ? detector.labelFor(el) : "") || el.getAttribute("aria-label") || (detector.findGroupLabel ? detector.findGroupLabel(radios) : "") || options.map((o) => o.text).join(" / "),
                options: options.map((o) => ({ value: o.value, text: o.text }))
              });
              continue;
            }
            if (el.getAttribute("role") === "group" || el.getAttribute("role") === "listitem" && el.querySelector('[role="checkbox"]')) {
              const checkboxes = Array.from(el.querySelectorAll('[role="checkbox"]')).filter((c) => isVisible(c));
              if (checkboxes.length) {
                const groupCard = el.closest('[role="listitem"], fieldset, .geS5n, .Qr7Oae') || el;
                if (checkboxGroupsSeen.has(groupCard)) continue;
                checkboxGroupsSeen.add(groupCard);
                const headingEl = groupCard.querySelector(
                  'legend, [role="heading"], [class*="M7eMe"], .M7eMe, [jsname="r3E8ec"], [class*="heading"], [class*="title"], [data-automation-id="questionTitle"]'
                );
                const questionLabel = headingEl ? (headingEl.innerText || headingEl.textContent || "").trim() : "";
                const options = checkboxes.map((c) => {
                  const optText = (utils.getChoiceOptionText ? utils.getChoiceOptionText(c) : "") || (c.value || c.innerText || "").trim();
                  return { value: optText, text: optText };
                }).filter((o) => o.text);
                if (options.length) {
                  const id2 = assignId(groupCard, counter++);
                  checkboxes.forEach((c) => c.setAttribute("data-jobfill-group", id2));
                  fields.push({
                    id: id2,
                    tag: "checkbox-group",
                    label: questionLabel || (detector.labelFor ? detector.labelFor(groupCard) : "") || options.map((o) => o.text).join(" / "),
                    options
                  });
                  continue;
                }
              }
              if (el.getAttribute("role") === "group" || el.getAttribute("role") === "listitem") continue;
            }
            if (el.getAttribute("role") === "listitem") continue;
            if (el.disabled || el.readOnly) continue;
            const type = (el.type || "text").toLowerCase();
            if (["hidden", "submit", "button", "reset", "image"].includes(type)) continue;
            if (!isVisible(el)) {
              if (type !== "file") continue;
            }
            if (type === "radio") {
              const groupKey = el.name || el.id;
              if (radioGroupsSeen.has(groupKey)) continue;
              radioGroupsSeen.add(groupKey);
              const group = Array.from(document.querySelectorAll(`input[type="radio"][name="${CSS.escape(el.name)}"]`));
              const options = group.map((g) => ({ value: g.value, text: (detector.labelFor ? detector.labelFor(g) : "") || g.value }));
              const id2 = assignId(el, counter++);
              group.forEach((g) => g.setAttribute("data-jobfill-group", id2));
              fields.push({
                id: id2,
                tag: "radio-group",
                label: (detector.findGroupLabel ? detector.findGroupLabel(group) : "") || options.map((o) => o.text).join(" / "),
                options
              });
              continue;
            }
            const id = assignId(el, counter++);
            if (type === "checkbox") {
              const cardSelectors = [
                '[role="listitem"]',
                "fieldset",
                "[data-item-id]",
                ".geS5n",
                ".Qr7Oae",
                "[jsmodel]",
                '[class*="form-group"]',
                '[class*="questionItem"]'
              ];
              let groupCard = null;
              for (const sel of cardSelectors) {
                groupCard = el.closest(sel);
                if (groupCard) break;
              }
              if (groupCard) {
                if (checkboxGroupsSeen.has(groupCard)) continue;
                checkboxGroupsSeen.add(groupCard);
                const groupCheckboxes = Array.from(groupCard.querySelectorAll('input[type="checkbox"]')).filter((c) => isVisible(c));
                if (!groupCheckboxes.length) continue;
                const headingEl = groupCard.querySelector(
                  'legend, [role="heading"], [class*="M7eMe"], .M7eMe, [jsname="r3E8ec"], [class*="heading"], [class*="title"], [data-automation-id="questionTitle"]'
                );
                const questionLabel = headingEl ? (headingEl.innerText || headingEl.textContent || "").trim() : "";
                const options = groupCheckboxes.map((c) => {
                  const optLabel = (detector.labelFor ? detector.labelFor(c) : "") || c.value || c.name || "";
                  return { value: optLabel, text: optLabel };
                });
                if (options.length && (questionLabel || options[0].text)) {
                  const groupId = assignId(groupCard, counter++);
                  groupCheckboxes.forEach((c) => c.setAttribute("data-jobfill-group", groupId));
                  fields.push({
                    id: groupId,
                    tag: "checkbox-group",
                    label: questionLabel || options.map((o) => o.text).join(" / "),
                    options
                  });
                  continue;
                }
              }
              fields.push({ id, tag: "checkbox", label: (detector.labelFor ? detector.labelFor(el) : "") || el.name || "checkbox" });
              continue;
            }
            if (el.tagName === "SELECT") {
              const options = extractPassiveOptions(el);
              fields.push({ id, tag: "select", label: detector.labelFor ? detector.labelFor(el) : "", options });
              continue;
            }
            if (type === "file") {
              const fileLabel = (detector.labelFor ? detector.labelFor(el) : "") || el.getAttribute("aria-label") || el.name || el.id || "Resume / CV File";
              fields.push({ id, tag: "file", label: fileLabel });
              continue;
            }
            if (["text", "email", "tel", "url", "number", "date", "search"].includes(type) || el.tagName === "TEXTAREA") {
              if (el.closest && el.closest('[role="radio"], [role="checkbox"], [role="radiogroup"]') || el.getAttribute && (el.getAttribute("aria-label") === "Other response" || el.getAttribute("data-initial-value") === "__other_option__") || el.classList?.contains && el.classList.contains("quantumWizTextinputPaperinputInput") && el.closest?.('.docssharedWizToggleLabeledContainer, [class*="Radio"], [class*="radio"]')) {
                continue;
              }
              const isCombobox = el.getAttribute("role") === "combobox" || el.getAttribute("aria-haspopup") === "listbox" || el.getAttribute("aria-autocomplete") === "list" || Boolean(el.list);
              const options = extractPassiveOptions(el);
              fields.push({
                id,
                tag: el.tagName === "TEXTAREA" ? "textarea" : isCombobox ? "combobox" : "input",
                type,
                label: detector.labelFor ? detector.labelFor(el) : "",
                placeholder: el.placeholder || "",
                maxLength: el.maxLength && el.maxLength > 0 ? el.maxLength : void 0,
                options: options.length ? options : void 0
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
    }
  });

  // src/content/filler/direct-filler.js
  var require_direct_filler = __commonJS({
    "src/content/filler/direct-filler.js"(exports, module) {
      (function() {
        require_utils();
        require_rules();
        const root = typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : self;
        root.JobFill = root.JobFill || {};
        function formatTextForField(text, field = {}) {
          if (!text) return "";
          const isSingleLine = field.tag === "input" || field.type && field.type !== "textarea";
          let formatted = text.trim();
          if (isSingleLine) {
            formatted = formatted.replace(/\r?\n+/g, " ").replace(/\s+/g, " ").trim();
          }
          if (field.maxLength && field.maxLength > 0 && formatted.length > field.maxLength) {
            let truncated = formatted.slice(0, field.maxLength);
            const lastSentence = truncated.lastIndexOf(". ");
            if (lastSentence > field.maxLength * 0.6) {
              truncated = truncated.slice(0, lastSentence + 1);
            }
            return truncated;
          }
          return formatted;
        }
        function getProjectAnswer(personalDetails = {}, structuredProfile = {}, field = {}) {
          const github = (personalDetails["pf-github"] || "https://github.com/Vamshi7023").trim();
          const portfolio = (personalDetails["pf-portfolio"] || "https://portfolio-vamshi-krishna.vercel.app/").trim();
          if (field.type === "url") {
            return portfolio || github || "https://github.com/Vamshi7023";
          }
          const custom = (personalDetails["pf-project"] || "").trim();
          let baseAnswer = custom;
          if (!baseAnswer) {
            baseAnswer = `Built BrowseCart, a high-performance e-commerce backend service using Node.js, Express, MongoDB, and Redis. It solves high-concurrency catalog searching and checkout performance bottlenecks. I personally architected the RESTful APIs, JWT authentication, and distributed Redis caching layer. The hardest technical problem was solving race conditions and cache invalidation during flash-sale inventory updates, which I solved using Redis distributed locks and atomic database operations. GitHub: ${github} | Portfolio: ${portfolio}`;
          }
          return formatTextForField(baseAnswer, field);
        }
        function tryDirectFill(field, personalDetails = {}, structuredProfile = {}) {
          if (field.tag === "file" || field.type === "file") {
            return { id: field.id, value: "UPLOAD_RESUME", confidence: "high" };
          }
          const label = (field.label || "").toLowerCase();
          if (!label) return null;
          const utils = root.JobFill.Utils || {};
          if (utils.isProjectLinkQuestion ? utils.isProjectLinkQuestion(label, field.type) : false) {
            const link = (personalDetails["pf-portfolio"] || personalDetails["pf-github"] || "").trim();
            if (link) {
              return { id: field.id, value: link, confidence: "high" };
            }
          }
          if (utils.isProjectQuestion ? utils.isProjectQuestion(label) : false) {
            const projectAns = getProjectAnswer(personalDetails, structuredProfile, field);
            if (projectAns) {
              return { id: field.id, value: projectAns, confidence: "high" };
            }
          }
          if (/country\s*(code|dial(?:ing)?\s*code)|dial(?:ing)?\s*code|isd\s*code/i.test(label)) {
            if (field.tag === "select" || field.tag === "radio-group") {
              const match = (field.options || []).find(
                (option) => /^\+?91$/.test(String(option.value).trim()) || /^\+?91\b/.test(String(option.text).trim()) || /india/i.test(String(option.text))
              );
              return match ? { id: field.id, value: match.value, confidence: "high" } : null;
            }
            return { id: field.id, value: "+91", confidence: "high" };
          }
          const isAboutSelf = /\btell\s*(?:us|me)\s*about\s*yourself\b|\bbrief\s*(?:intro|introduction|profile|bio)\b|\babout\s*(?:you|yourself)\b|\bdescribe\s*yourself\b/i.test(label);
          const isWhyHire = /\bwhy\s*(?:should\s*we\s*hire\s*you|are\s*you\s*(?:a\s*)?(?:good\s*)?fit|do\s*you\s*want\s*to\s*join)\b|\bwhy\s*(?:this\s*role|this\s*company|work\s*with\s*us|this\s*job|amber)\b|\bwhy\s*are\s*you\s*(?:interested|applying)\b/i.test(label);
          const isAiCode = /\b(?:ai[\-\s]?generated\s*code|ai\s*code|copilot|chatgpt|llm\s*code)\b.*\b(?:incorrect|wrong|bug|error|hallucinat|break)/i.test(label) || /\binstance\s*where\s*ai.*(?:incorrect|wrong|failed|bug)\b/i.test(label);
          const isCoverLetter = /\bcover\s*letter\b|\bcover\s*note\b|\bnote\s*to\s*(?:the\s*)?(?:hiring\s*manager|recruiter|employer)\b|\bbrief\s*note\b/i.test(label);
          const isStrengths = /\b(?:key\s*)?strengths?\b|\bgreatest\s*strength\b|\bweakness(?:es)?\b/i.test(label);
          const isKnownNarrative = isAboutSelf || isWhyHire || isAiCode || isCoverLetter || isStrengths;
          if (field.tag === "textarea" && !isKnownNarrative) return null;
          const isChoiceField = field.tag === "select" || field.tag === "radio-group" || field.tag === "checkbox-group" || field.options && field.options.length > 0;
          const needsAiPatterns = root.JobFill.Rules?.NEEDS_AI_PATTERNS || [];
          if (!isKnownNarrative && !isChoiceField) {
            const isTechAssessment = /\bbackend\s*technolog|\bfrontend\s*experience|\bhands[- ]?on\s*frontend|\brest\s*apis?\b|\bsql\b.*\b(?:relational|database|proficiency)|\b(?:relational|database|proficiency)\b.*\bsql\b|\bredis\b|\bcaching\s*technolog|\bproduction\s*debug|\bdata\s*engineering\b|\byears\b.*\bexperience\b|\bexperience\b.*\byears\b/i.test(label);
            if (!isTechAssessment) {
              for (const pat of needsAiPatterns) {
                if (pat.test(label) && !/\byears\b|\btotal\b|\bnumber\b|\bctc\b|\bsalary\b|\bstipend\b|\bcompensation\b|\bnotice\b/i.test(label)) {
                  return null;
                }
              }
            }
          }
          const rules = root.JobFill.Rules?.DIRECT_FILL_RULES || [];
          let bestMatch = null;
          for (const rule of rules) {
            for (const pat of rule.patterns) {
              if (pat.test(label)) {
                if (rule.priority === "low" && bestMatch) continue;
                bestMatch = rule;
                break;
              }
            }
            if (bestMatch && bestMatch.priority !== "low") break;
          }
          if (!bestMatch) return null;
          let value = "";
          const experiences = structuredProfile?.experiences || [];
          const education = structuredProfile?.education || [];
          const edu0 = education[0] || {};
          if (bestMatch.pfId === "pf-resumelink") {
            if (field.tag === "radio-group" || field.tag === "select" || /\b(?:yes|no|walk[\-\s]?in|attend|office|interview|round)\b/i.test(label)) {
              return null;
            }
            const link = (personalDetails["pf-resumelink"] || "").trim();
            if (link) {
              return { id: field.id, value: link, confidence: "high" };
            }
            return { id: field.id, value: "", confidence: "low", skipAI: true, manualReview: true };
          } else if (bestMatch.pfId === "pf-university") {
            value = (personalDetails["pf-university"] || edu0.school || edu0.university || "Vellore Institute of Technology").trim();
          } else if (bestMatch.pfId === "pf-degree") {
            value = (personalDetails["pf-degree"] || edu0.degree || "M.Tech").trim();
            if (utils.isGpaText ? utils.isGpaText(value) : /\bcgpa\b|\bgpa\b|\bmarks\b|%/i.test(value)) {
              value = edu0.degree && (!utils.isGpaText || !utils.isGpaText(edu0.degree)) ? edu0.degree : "M.Tech";
            }
          } else if (bestMatch.pfId === "pf-major") {
            const rawMajor = (personalDetails["pf-major"] || edu0.major || edu0.fieldOfStudy || "Computer Science Engineering").trim();
            value = utils.cleanMajorText ? utils.cleanMajorText(rawMajor) : rawMajor;
          } else if (bestMatch.pfId === "pf-gpa") {
            value = (personalDetails["pf-gpa"] || edu0.gpa || "8.70").trim();
          } else if (bestMatch.pfId === "pf-gradyear") {
            value = (personalDetails["pf-gradyear"] || edu0.graduationYear || edu0.year || "2026").trim();
          } else if (bestMatch.pfId === "__start_year") {
            const gradYearNum = parseInt(personalDetails["pf-gradyear"] || edu0.graduationYear || "2026", 10);
            value = edu0.startYear ? String(edu0.startYear) : gradYearNum ? String(gradYearNum - 5) : "2021";
          } else if (bestMatch.pfId === "__start_month") {
            value = edu0.startMonth || "Aug";
          } else if (bestMatch.pfId === "__grad_month") {
            value = edu0.endMonth || edu0.gradMonth || "May";
          } else if (bestMatch.pfId === "__experience") {
            value = (personalDetails["pf-experience"] || "").trim();
            if (!value) {
              value = experiences.length > 0 ? `${experiences.length} Year${experiences.length > 1 ? "s" : ""}` : "Fresher";
            }
          } else if (bestMatch.pfId === "__fullname") {
            if (/\b(?:company|employer|organization|organisation|firm|workplace|institution|school|college|university|project|file|reference|manager)\b/i.test(label)) {
              return null;
            }
            const first = (personalDetails["pf-firstname"] || "").trim();
            const last = (personalDetails["pf-lastname"] || "").trim();
            value = [first, last].filter(Boolean).join(" ");
          } else if (bestMatch.pfId === "__city") {
            value = (personalDetails["pf-current-location"] || "Bengaluru").trim();
          } else if (bestMatch.pfId === "__state") {
            value = "Karnataka";
          } else if (bestMatch.pfId === "__pincode") {
            const addr = personalDetails["pf-address"] || "";
            const pinMatch = addr.match(/\b\d{6}\b/) || addr.match(/\b\d{5}\b/);
            value = pinMatch ? pinMatch[0] : "560060";
          } else if (bestMatch.pfId === "__country") {
            value = "India";
          } else if (bestMatch.pfId === "__nationality") {
            value = (personalDetails["pf-nationality"] || "Indian").trim();
          } else if (bestMatch.pfId === "__notice_period" || bestMatch.pfId === "__immediate_joiner") {
            value = (personalDetails["pf-notice-period"] || "Immediate").trim();
          } else if (bestMatch.pfId === "__backlogs") {
            value = (personalDetails["pf-backlogs"] || "0").trim();
          } else if (bestMatch.pfId === "__10th_marks") {
            value = (personalDetails["pf-10th-marks"] || "90%").trim();
            if (field.type === "number") value = value.replace(/[^0-9.]/g, "") || "90";
          } else if (bestMatch.pfId === "__10th_year") {
            value = (personalDetails["pf-10th-year"] || "2019").trim();
          } else if (bestMatch.pfId === "__10th_board") {
            value = (personalDetails["pf-10th-board"] || "CBSE").trim();
          } else if (bestMatch.pfId === "__12th_marks") {
            value = (personalDetails["pf-12th-marks"] || "88%").trim();
            if (field.type === "number") value = value.replace(/[^0-9.]/g, "") || "88";
          } else if (bestMatch.pfId === "__12th_year") {
            value = (personalDetails["pf-12th-year"] || "2021").trim();
          } else if (bestMatch.pfId === "__12th_board") {
            value = (personalDetails["pf-12th-board"] || "CBSE").trim();
          } else if (bestMatch.pfId === "__fresher") {
            value = "Fresher";
          } else if (bestMatch.pfId === "__work_mode") {
            const isYesNoGroup = field.options && field.options.length >= 2 && field.options.length <= 3 && field.options.every((o) => /^(yes|no|maybe)$/i.test(String(o.text || o.value || "").trim()));
            if (isYesNoGroup) {
              value = "Yes";
            } else {
              value = (personalDetails["pf-work-mode"] || "Hybrid").trim();
            }
          } else if (bestMatch.pfId === "__shift_flexibility") {
            value = (personalDetails["pf-shifts"] || "Yes").trim();
          } else if (bestMatch.pfId === "__negative_disclosure") {
            value = "No";
          } else if (bestMatch.pfId === "__source") {
            value = "LinkedIn";
          } else if (bestMatch.pfId === "__about_self") {
            value = (personalDetails["pf-about-self"] || "").trim();
            if (!value) {
              value = "I am a Full Stack Developer skilled in Node.js, Express, React, and MongoDB/SQL. I build responsive web applications, secure REST APIs, and automated CI/CD pipelines with strong problem-solving and clean code practices.";
            }
            if (field.tag === "input" && !field.maxLength) {
              value = value.replace(/\r?\n+/g, " ").replace(/\s+/g, " ").trim();
            }
          } else if (bestMatch.pfId === "__why_hire") {
            value = (personalDetails["pf-why-hire"] || "").trim();
            if (!value) {
              value = "I bring strong foundations in computer science and full-stack software development, with practical experience building scalable backend APIs, Redis caching layers, and responsive React frontends. I write clean, maintainable code, learn quickly, and am ready to make immediate contributions.";
            }
            if (field.tag === "input" && !field.maxLength) {
              value = value.replace(/\r?\n+/g, " ").replace(/\s+/g, " ").trim();
            }
          } else if (bestMatch.pfId === "__cover_letter") {
            const name = personalDetails["pf-firstname"] || personalDetails["pf-fullname"] || "TK Vamshi Krishna";
            const skills = personalDetails["pf-skills"] || "Node.js, Express, React, and SQL";
            const degree = personalDetails["pf-degree"] || "M.Tech CSE";
            value = `Dear Hiring Team,

I am writing to express my strong interest in this position. With a strong academic background in ${degree} and practical experience building scalable web applications with ${skills}, I am excited about the opportunity to contribute immediately to your team. I write clean, well-tested code and learn rapidly.

Thank you for your consideration.

Best regards,
${name}`;
            if (field.tag === "input" && !field.maxLength) {
              value = value.replace(/\r?\n+/g, " ").replace(/\s+/g, " ").trim();
            }
          } else if (bestMatch.pfId === "__application_source") {
            value = "LinkedIn";
          } else if (bestMatch.pfId === "__applied_before") {
            value = "No";
          } else if (bestMatch.pfId === "__start_date") {
            const noticePeriod = (personalDetails["pf-notice-period"] || "").trim();
            if (noticePeriod && /immediate|asap|right\s*away/i.test(noticePeriod)) {
              value = "Immediately";
            } else if (noticePeriod) {
              value = noticePeriod;
            } else {
              value = "Immediately";
            }
          } else if (bestMatch.pfId === "__education_gap") {
            value = "No";
          } else if (bestMatch.pfId === "__service_bond") {
            value = "No";
          } else if (bestMatch.pfId === "__strengths") {
            value = "Strong analytical problem-solving, rapid mastery of modern frameworks and architectures, clean self-documenting code, and high ownership across backend and frontend development.";
          } else if (bestMatch.pfId === "__weaknesses") {
            value = "I sometimes invest extra time perfecting code architecture and optimization early on, but I now focus on shipping working MVPs first and iterating based on measured performance.";
          } else if (bestMatch.pfId === "__father_name") {
            value = personalDetails["pf-father-name"] || (personalDetails["pf-lastname"] ? `${personalDetails["pf-lastname"]} Sr.` : "N/A");
          } else if (bestMatch.pfId === "__mother_name") {
            value = personalDetails["pf-mother-name"] || "N/A";
          } else if (bestMatch.pfId === "pf-authwork") {
            value = (personalDetails["pf-authwork"] || "Yes").trim();
          } else if (bestMatch.pfId === "pf-visa") {
            value = (personalDetails["pf-visa"] || "No").trim();
          } else if (bestMatch.pfId === "pf-gender") {
            value = (personalDetails["pf-gender"] || "Male").trim();
          } else if (bestMatch.pfId === "pf-in-person") {
            value = (personalDetails["pf-in-person"] || "Yes").trim();
          } else if (bestMatch.pfId === "pf-comfortable-location") {
            value = (personalDetails["pf-comfortable-location"] || "Yes").trim();
          } else if (bestMatch.pfId === "pf-stipend") {
            value = (personalDetails["pf-stipend"] || "Negotiable").trim();
          } else if (bestMatch.pfId === "pf-ctc") {
            value = (personalDetails["pf-ctc"] || "Negotiable").trim();
          } else if (bestMatch.pfId === "__current_company") {
            value = (experiences[0]?.company || "").trim();
            if (!value) return null;
          } else if (bestMatch.pfId === "__current_title") {
            value = (experiences[0]?.title || "Software Engineer").trim();
          } else if (bestMatch.pfId === "__programming_languages") {
            const skills = personalDetails["pf-skills"] || "";
            const extracted = utils.extractProgrammingLanguages ? utils.extractProgrammingLanguages(skills, "") : "JavaScript, Python";
            if (/\bwhat\s*programming\s*language\b|\bpreferred\s*(?:programming\s*)?language\b|\bprimary\s*language\b/i.test(label)) {
              value = extracted.split(",")[0].trim() || "JavaScript";
            } else {
              value = extracted;
            }
          } else if (bestMatch.pfId === "__ai_code_instance") {
            value = "I caught an AI suggestion that missed input validation middleware in an Express.js REST route. I verified the API contract in official documentation, added schema validation, and verified the fix in Postman before committing.";
            if (field.tag === "input" && !field.maxLength) {
              value = value.replace(/\r?\n+/g, " ").replace(/\s+/g, " ").trim();
            }
          } else if (bestMatch.pfId === "__project" || bestMatch.pfId === "pf-project") {
            value = getProjectAnswer(personalDetails, structuredProfile, field);
          } else if (bestMatch.pfId === "__project_link") {
            value = (personalDetails["pf-portfolio"] || personalDetails["pf-github"] || "").trim();
          } else if (bestMatch.pfId === "__backend_technologies") {
            value = "Node.js / Python / other backend frameworks";
          } else if (bestMatch.pfId === "__rest_api_experience") {
            value = "REST APIs with validation, authentication and error handling";
          } else if (bestMatch.pfId === "__sql_database_experience") {
            value = "Joins, subqueries and relational data modelling";
          } else if (bestMatch.pfId === "__redis_caching_experience") {
            value = "Yes, implemented caching with expiry and invalidation strategies";
          } else if (bestMatch.pfId === "__production_debugging") {
            value = "Yes, using logs, metrics and tracing";
          } else if (bestMatch.pfId === "__data_engineering_experience") {
            value = "0\u20132 years";
          } else if (bestMatch.pfId === "__frontend_experience") {
            const exp = (personalDetails["pf-experience"] || "").trim();
            value = exp && exp !== "0" ? exp : experiences.length > 0 ? `${experiences.length} Year${experiences.length > 1 ? "s" : ""}` : "Fresher";
          } else {
            value = (personalDetails[bestMatch.pfId] || "").trim();
          }
          if (!value) return null;
          const fieldType = (field.type || "").toLowerCase();
          const lowerLabel = label.toLowerCase();
          if (fieldType === "url" || /\b(?:url|link|website)\b/i.test(lowerLabel) || /\b(?:linkedin|github|portfolio)\b/i.test(lowerLabel)) {
            if (typeof value === "string" && (utils.isValidUrl ? !utils.isValidUrl(value) : !/^https?:\/\/|^(?:www\.)?[a-zA-Z0-9_\-]+\.[a-zA-Z]{2,}/i.test(value.trim()))) {
              return null;
            }
          }
          if (fieldType === "tel" || /\b(?:phone|mobile|cell|contact\s*number|telephone)\b/i.test(lowerLabel)) {
            if (typeof value === "string" && (utils.isValidPhone ? !utils.isValidPhone(value) : /^https?:\/\//i.test(value.trim()) || /\.com\b|\/file\/d\//i.test(value) || !/\d{5,}/.test(value))) {
              return null;
            }
          }
          if (fieldType === "email" || /\b(?:email|e-mail)\b/i.test(lowerLabel)) {
            if (typeof value === "string" && (utils.isValidEmail ? !utils.isValidEmail(value) : !value.includes("@") || value.includes(" ") || /^https?:\/\//i.test(value))) {
              return null;
            }
          }
          if (/\b(?:current\s*location|present\s*location|where\s*are\s*you\s*located)\b/i.test(lowerLabel)) {
            if (typeof value === "string" && (utils.isSkillsText ? utils.isSkillsText(value) : /\b(?:node\.?js|javascript|react|python|express|mongodb|sql|java|c\+\+|html|css|api)\b/i.test(value))) {
              return null;
            }
          }
          if (/\b(?:(?:work\s*)?experience\s*(?:in\s*years)?|years\s*of\s*experience)\b/i.test(lowerLabel)) {
            if (typeof value === "string" && (utils.isEducationText ? utils.isEducationText(value) : /university|institute|college|school|vit\b|b\.?tech|m\.?tech/i.test(value))) {
              return null;
            }
          }
          if (/\b(?:degree|qualification|highest\s*degree)\b/i.test(lowerLabel) && !/\b(?:gpa|cgpa|grade|percentage|marks)\b/i.test(lowerLabel)) {
            if (typeof value === "string" && (utils.isGpaText ? utils.isGpaText(value) : /\b(?:cgpa|gpa|marks|percentage)\b|%/i.test(value))) {
              value = (personalDetails["pf-degree"] || edu0.degree || "M.Tech").trim();
              if (utils.isGpaText && utils.isGpaText(value)) value = "M.Tech";
            }
          }
          if (/\b(?:major|department|branch|field\s*of\s*study|speciali[sz]ation)\b/i.test(lowerLabel)) {
            if (typeof value === "string") {
              if (utils.isGpaText && utils.isGpaText(value)) {
                value = "Computer Science and Engineering";
              } else if (utils.cleanMajorText) {
                value = utils.cleanMajorText(value);
              }
            }
          }
          if (/\b(?:year|graduation\s*year|grad\s*year|passout\s*year|passing\s*year|start\s*year|from\s*year|to\s*year|end\s*year)\b/i.test(lowerLabel)) {
            if (value === "1970" || value === "0" || value === 1970 || value === 0) {
              value = (personalDetails["pf-gradyear"] || edu0.graduationYear || "2026").trim();
            }
          }
          if (/\b(?:programming|coding|scripting|code\s*in)\b/i.test(lowerLabel)) {
            if (typeof value === "string" && (utils.isSpokenLanguageText ? utils.isSpokenLanguageText(value) : /\b(?:english|hindi|kannada|telugu|tamil|marathi|french|spanish|german)\b/i.test(value))) {
              const skills = personalDetails["pf-skills"] || "";
              const extracted = utils.extractProgrammingLanguages ? utils.extractProgrammingLanguages(skills, "") : "JavaScript, Python";
              if (/\bwhat\s*programming\s*language\b|\bpreferred\s*(?:programming\s*)?language\b|\bprimary\s*language\b/i.test(lowerLabel)) {
                value = extracted.split(",")[0].trim() || "JavaScript";
              } else {
                value = extracted;
              }
            }
          }
          if (/\b(?:spoken\s*languages?|natural\s*languages?|languages?\s*(?:known|spoken|you\s*speak))\b/i.test(lowerLabel)) {
            if (typeof value === "string" && (utils.isProgrammingLanguageText ? utils.isProgrammingLanguageText(value) : /\b(?:javascript|python|java|c\+\+|node\.?js)\b/i.test(value))) {
              value = (personalDetails["pf-languages"] || "English, Hindi").trim();
            }
          }
          if (/\b(?:company|employer|organization|organisation|firm|workplace)\b/i.test(lowerLabel)) {
            const first = (personalDetails["pf-firstname"] || "").trim().toLowerCase();
            const last = (personalDetails["pf-lastname"] || "").trim().toLowerCase();
            const fullName = [first, last].filter(Boolean).join(" ");
            const valLower = String(value).trim().toLowerCase();
            if (valLower && (fullName && (valLower === fullName || fullName.includes(valLower)) || first && first.length > 2 && valLower.includes(first) || last && last.length > 2 && valLower.includes(last))) {
              return null;
            }
          }
          if (field.tag === "select" || field.tag === "radio-group" || field.tag === "checkbox-group") {
            if (!field.options || !field.options.length) return null;
            const lowerVal = String(value).trim().toLowerCase();
            if (!lowerVal) return null;
            const isPlaceholder = (opt) => {
              const t = String(opt.text || "").trim().toLowerCase();
              const v = String(opt.value || "").trim().toLowerCase();
              if ((v === "0" || t === "0") && /backlog|arrear|standing|experience|fresher/i.test(label)) return false;
              return !v || v === "0" || /^(?:select|choose|month|year|day|--select--|please select|\s*)$/i.test(t);
            };
            const validOptions = field.options.filter((o) => !isPlaceholder(o));
            let match = validOptions.find((o) => {
              const oVal = String(o.value || "").trim().toLowerCase();
              const oText = String(o.text || "").trim().toLowerCase();
              const cleanOText = oText.replace(/^[a-z]\.\s*/i, "").trim();
              const cleanVal = lowerVal.replace(/^[a-z]\.\s*/i, "").trim();
              return oVal === lowerVal || oText === lowerVal || cleanOText === cleanVal || cleanOText === lowerVal;
            });
            if (!match) {
              if (lowerVal === "yes") {
                match = validOptions.find((o) => {
                  const t = String(o.text || o.value || "").trim().toLowerCase();
                  return t === "yes" || t.startsWith("yes") || t.includes("agree") || t.includes("true") || t.includes("willing") || t.includes("comfortable");
                });
              } else if (lowerVal === "no") {
                match = validOptions.find((o) => {
                  const t = String(o.text || o.value || "").trim().toLowerCase();
                  return t === "no" || t.startsWith("no") || t.includes("none") || t === "0" || t.includes("nil") || t.includes("never");
                });
              } else if (lowerVal === "0") {
                match = validOptions.find((o) => {
                  const t = String(o.text || o.value || "").trim().toLowerCase();
                  return t === "0" || t.includes("none") || t.includes("zero") || t.includes("nil") || t === "no" || t.startsWith("no");
                });
              } else if (lowerVal === "immediate") {
                match = validOptions.find((o) => {
                  const t = String(o.text || o.value || "").trim().toLowerCase();
                  return t.includes("immediate") || t.includes("0 days") || t.includes("15 days") || t.includes("< 15") || t === "yes";
                });
              } else if (lowerVal === "fresher" || lowerVal === "0-2 years" || lowerVal === "0\u20132 years" || lowerVal.includes("0-2") || lowerVal.includes("0\u20132")) {
                match = validOptions.find((o) => {
                  const t = String(o.text || o.value || "").trim().toLowerCase().replace(/[–—]/g, "-");
                  return t.includes("fresher") || t.includes("0 year") || t.includes("0-1") || t.includes("0-2") || t.includes("0 - 2") || t.includes("0 - 1") || t.includes("0 to 2") || t.includes("entry") || t.includes("less than 2") || t.includes("less than 1") || /^\s*0\s*-\s*[123]/.test(t);
                });
              } else if (lowerVal === "hybrid") {
                match = validOptions.find((o) => {
                  const t = String(o.text || o.value || "").trim().toLowerCase();
                  return t.includes("hybrid") || t.includes("office") || t.includes("any") || t.includes("both");
                });
              } else if (lowerVal === "male") {
                match = validOptions.find((o) => {
                  const t = String(o.text || o.value || "").trim().toLowerCase();
                  return t === "male" || t.startsWith("male");
                });
              }
            }
            if (!match) {
              match = validOptions.find((o) => {
                const oVal = String(o.value || "").trim().toLowerCase();
                const oText = String(o.text || "").trim().toLowerCase().replace(/^[a-z]\.\s*/i, "").trim();
                const cleanVal = lowerVal.replace(/^[a-z]\.\s*/i, "").trim();
                if (cleanVal.length >= 3 && (oText.includes(cleanVal) || cleanVal.includes(oText) || oVal.includes(cleanVal))) return true;
                const words = cleanVal.split(/[\s,/]+/).filter((w) => w.length >= 4);
                if (words.length && words.some((w) => oText.includes(w))) return true;
                return false;
              });
            }
            if (match) return { id: field.id, value: match.value, confidence: "high" };
            return null;
          }
          return { id: field.id, value, confidence: "high" };
        }
        root.JobFill.DirectFiller = {
          tryDirectFill,
          getProjectAnswer,
          formatTextForField
        };
      })();
      module.exports = globalThis.JobFill.DirectFiller;
    }
  });

  // src/content/filler/dom-filler.js
  var require_dom_filler = __commonJS({
    "src/content/filler/dom-filler.js"(exports, module) {
      (function() {
        require_utils();
        require_field_scanner();
        require_label_detector();
        const root = typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : self;
        root.JobFill = root.JobFill || {};
        const FIELD_ID_ATTR = "data-jobfill-id";
        const cssEscape = (str) => {
          if (typeof CSS !== "undefined" && CSS.escape) return CSS.escape(str);
          return String(str).replace(/["\\]/g, "\\$&");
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
            const button = Array.from(document.querySelectorAll('button, [role="button"]')).find((el) => isVisible(el) && pattern.test((el.innerText || el.getAttribute("aria-label") || "").trim()));
            if (!button) break;
            button.click();
            clicked++;
            await new Promise((resolve) => setTimeout(resolve, 250));
          }
          return clicked;
        }
        function setNativeValue(el, value) {
          el.dispatchEvent(new Event("focus", { bubbles: true }));
          const proto = Object.getPrototypeOf(el);
          const descriptor = Object.getOwnPropertyDescriptor(proto, "value") || Object.getOwnPropertyDescriptor(Object.getPrototypeOf(proto), "value");
          if (descriptor && descriptor.set) {
            descriptor.set.call(el, value);
          } else {
            el.value = value;
          }
          try {
            el.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: String(value) }));
          } catch (e) {
          }
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
          el.dispatchEvent(new Event("blur", { bubbles: true }));
        }
        function flagField(el) {
          el.style.outline = "2px solid #f5b942";
          el.style.outlineOffset = "1px";
        }
        function attachFileToInput(el, fileData) {
          try {
            if (!el || !fileData) return false;
            const rawBase64 = fileData.dataBase64 || fileData.data || fileData.base64;
            if (!rawBase64 || typeof rawBase64 !== "string") {
              console.warn("JobFill AI: Resume file data missing base64 payload.");
              return false;
            }
            let cleanBase64 = rawBase64.replace(/^data:[^;]+;base64,/i, "").replace(/\s+/g, "");
            while (cleanBase64.length % 4 !== 0) {
              cleanBase64 += "=";
            }
            const bytes = atob(cleanBase64);
            const arr = new Uint8Array(bytes.length);
            for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
            const fileName = fileData.name || "resume.pdf";
            const fileType = fileData.type || "application/pdf";
            let file;
            try {
              file = new File([arr], fileName, {
                type: fileType,
                lastModified: Date.now()
              });
            } catch (fileErr) {
              const blob = new Blob([arr], { type: fileType });
              blob.name = fileName;
              blob.lastModifiedDate = /* @__PURE__ */ new Date();
              file = blob;
            }
            let dt = null;
            try {
              dt = new DataTransfer();
              dt.items.add(file);
            } catch (dtErr) {
              console.warn("JobFill AI: DataTransfer creation failed:", dtErr);
            }
            let assigned = false;
            if (dt && dt.files) {
              try {
                const proto = HTMLInputElement.prototype;
                const descriptor = Object.getOwnPropertyDescriptor(proto, "files");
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
                  console.warn("JobFill AI: Direct files assignment failed:", assignErr);
                }
              }
            }
            try {
              el.dispatchEvent(new Event("pointerdown", { bubbles: true }));
              el.dispatchEvent(new Event("mousedown", { bubbles: true }));
              el.dispatchEvent(new Event("focus", { bubbles: true }));
              el.dispatchEvent(new Event("input", { bubbles: true }));
              el.dispatchEvent(new Event("change", { bubbles: true }));
              el.dispatchEvent(new Event("blur", { bubbles: true }));
            } catch (e) {
            }
            if (dt) {
              try {
                const dropTargets = [
                  el,
                  el.parentElement,
                  el.closest ? el.closest('.keka-file-upload, [class*="upload"], [class*="drop"], label, div') : null
                ].filter(Boolean);
                const seen = /* @__PURE__ */ new Set();
                for (const target of dropTargets) {
                  if (seen.has(target)) continue;
                  seen.add(target);
                  try {
                    const dropEvent = new DragEvent("drop", {
                      bubbles: true,
                      cancelable: true,
                      dataTransfer: dt
                    });
                    target.dispatchEvent(dropEvent);
                  } catch (dragErr) {
                  }
                }
              } catch (dragWrapErr) {
              }
            }
            try {
              const form = el.closest ? el.closest("form") : null;
              if (form) form.dispatchEvent(new Event("change", { bubbles: true }));
            } catch (formErr) {
            }
            try {
              el.style.outline = "2px solid #34d399";
              el.style.outlineOffset = "2px";
              const container = el.closest ? el.closest('.keka-file-upload, [class*="drop"], [class*="upload"], [class*="file"], label, div') : null;
              if (container && container !== document.body) {
                container.style.outline = "2px solid #34d399";
                container.style.outlineOffset = "2px";
              }
            } catch (styleErr) {
            }
            return assigned || true;
          } catch (err) {
            console.error("JobFill AI: Failed to attach file to input:", err?.message || err);
            return false;
          }
        }
        async function fillCustomSelect(trigger, targetValue, fieldOptions) {
          if (!trigger || !targetValue) return false;
          const targetLower = String(targetValue).trim().toLowerCase();
          function findBestOptionEl(optionEls) {
            let exactText = null;
            let exactValue = null;
            let startsWith = null;
            let contains = null;
            for (const el of optionEls) {
              if (!isVisible(el)) continue;
              const text = (el.getAttribute("data-value") || el.getAttribute("aria-label") || el.innerText || el.textContent || "").trim();
              const value = (el.getAttribute("data-value") || el.getAttribute("value") || "").trim();
              const textL = text.toLowerCase();
              const valueL = value.toLowerCase();
              if (/^(select|choose|--|please select|none)$/i.test(text)) continue;
              if (textL === targetLower || valueL === targetLower) {
                exactText = el;
                break;
              }
              if (!exactValue && valueL === targetLower) exactValue = el;
              if (!startsWith && textL.startsWith(targetLower)) startsWith = el;
              if (!contains && targetLower.length >= 3 && textL.includes(targetLower)) contains = el;
            }
            return exactText || exactValue || startsWith || contains || null;
          }
          trigger.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
          trigger.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true }));
          trigger.click();
          trigger.dispatchEvent(new Event("focus", { bubbles: true }));
          const OPTION_SELECTORS = [
            '[role="option"]',
            '[role="menuitem"]',
            '[role="listitem"]',
            "li[data-value]",
            'li[class*="option"]',
            'li[class*="item"]',
            '[class*="dropdown__item"]',
            '[class*="dropdown-item"]',
            '[class*="select__option"]',
            '[class*="Select-option"]',
            '[class*="menu-item"]',
            '[class*="list-item"]'
          ].join(", ");
          let matchEl = null;
          for (let attempt = 0; attempt < 8; attempt++) {
            await new Promise((r) => setTimeout(r, 100));
            const controlsId = trigger.getAttribute("aria-controls") || trigger.getAttribute("aria-owns");
            if (controlsId) {
              const panel = document.getElementById(controlsId);
              if (panel) {
                matchEl = findBestOptionEl(panel.querySelectorAll(OPTION_SELECTORS));
                if (matchEl) break;
              }
            }
            let ancestor = trigger.parentElement;
            for (let i = 0; i < 4 && ancestor; i++, ancestor = ancestor.parentElement) {
              matchEl = findBestOptionEl(ancestor.querySelectorAll(OPTION_SELECTORS));
              if (matchEl) break;
            }
            if (matchEl) break;
            const globalPanel = document.querySelector(
              '[role="listbox"]:not([aria-hidden="true"]), [role="menu"]:not([aria-hidden="true"]), [class*="dropdown__menu"], [class*="dropdown-menu"], [class*="select__menu"], [class*="Select-menu-outer"], [class*="select-options"]'
            );
            if (globalPanel && isVisible(globalPanel)) {
              matchEl = findBestOptionEl(globalPanel.querySelectorAll(OPTION_SELECTORS));
              if (matchEl) break;
            }
          }
          if (!matchEl) {
            const inp = trigger.tagName === "INPUT" ? trigger : trigger.querySelector("input");
            if (inp) setNativeValue(inp, targetValue);
            trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", keyCode: 27, bubbles: true }));
            trigger.dispatchEvent(new Event("blur", { bubbles: true }));
            return false;
          }
          matchEl.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
          matchEl.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
          matchEl.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true }));
          matchEl.click();
          matchEl.dispatchEvent(new Event("click", { bubbles: true }));
          matchEl.dispatchEvent(new Event("change", { bubbles: true }));
          const chosenText = (matchEl.innerText || matchEl.textContent || "").trim();
          trigger.setAttribute("data-jobfill-value", chosenText);
          if (trigger.tagName === "INPUT") {
            setNativeValue(trigger, chosenText);
          }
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
            needsReview.push(`${label} \u2014 click "Add file" and upload your resume manually (Google's file picker can't be automated by extensions)`);
          }
          const syncItems = [];
          const customSelectItems = [];
          for (const item of values) {
            if (item._tag === "custom-select" || item._tag === "combobox") {
              customSelectItems.push(item);
            } else {
              syncItems.push(item);
            }
          }
          for (const item of syncItems) {
            const { id, values: multiValues, confidence, skip } = item;
            let value = item.value;
            if (skip || value === void 0 && !multiValues) continue;
            const groupCheckboxes = document.querySelectorAll(
              `input[type="checkbox"][data-jobfill-group="${cssEscape(id)}"], [role="checkbox"][data-jobfill-group="${cssEscape(id)}"]`
            );
            if (groupCheckboxes.length) {
              const valList = Array.isArray(value) ? value : Array.isArray(multiValues) ? multiValues : [value];
              let anyClicked = false;
              const getBoxText = (box) => {
                if (box.tagName === "INPUT" && box.value) return box.value.trim().toLowerCase();
                const fromUtil = utils.getChoiceOptionText ? utils.getChoiceOptionText(box) : "";
                if (fromUtil) return fromUtil.trim().toLowerCase();
                return (box.getAttribute("data-answer-value") || box.getAttribute("aria-label") || box.innerText || box.textContent || "").trim().toLowerCase();
              };
              for (const rawVal of valList) {
                if (!rawVal) continue;
                const targetVal = String(rawVal).trim().toLowerCase();
                let targetBox = Array.from(groupCheckboxes).find((b) => {
                  const t = getBoxText(b);
                  const cleanT = t.replace(/^[a-z]\.\s*/i, "").trim();
                  const cleanVal = targetVal.replace(/^[a-z]\.\s*/i, "").trim();
                  return t === targetVal || cleanT === cleanVal;
                });
                if (!targetBox) {
                  targetBox = Array.from(groupCheckboxes).find((b) => {
                    const cleanT = getBoxText(b).replace(/[–—]/g, "-");
                    const cleanVal = targetVal.replace(/[–—]/g, "-");
                    return cleanT.includes(cleanVal) || cleanVal.includes(cleanT);
                  });
                }
                if (!targetBox && targetVal.length >= 3) {
                  targetBox = Array.from(groupCheckboxes).find((b) => {
                    const t = getBoxText(b);
                    return t.includes(targetVal) || targetVal.includes(t);
                  });
                }
                if (targetBox) {
                  const isChecked = targetBox.checked || targetBox.getAttribute("aria-checked") === "true";
                  if (!isChecked) {
                    const clickTarget = targetBox.closest(".docssharedWizToggleLabeledContainer") || targetBox;
                    clickTarget.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
                    clickTarget.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
                    clickTarget.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
                    clickTarget.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
                    if (typeof clickTarget.click === "function") clickTarget.click();
                    if (typeof targetBox.click === "function" && clickTarget !== targetBox) targetBox.click();
                    clickTarget.dispatchEvent(new Event("click", { bubbles: true }));
                    clickTarget.dispatchEvent(new Event("change", { bubbles: true }));
                    if (targetBox.tagName === "INPUT") targetBox.checked = true;
                    if (targetBox.setAttribute) targetBox.setAttribute("aria-checked", "true");
                  }
                  anyClicked = true;
                }
              }
              if (anyClicked) {
                filledCount++;
                if (confidence === "low") {
                  flagField(groupCheckboxes[0]);
                  needsReview.push(item.label || id);
                }
              }
              continue;
            }
            const groupRadios = document.querySelectorAll(`input[type="radio"][data-jobfill-group="${cssEscape(id)}"], [role="radio"][data-jobfill-group="${cssEscape(id)}"]`);
            if (groupRadios.length) {
              const valLower = String(value).trim().toLowerCase();
              const getRadioText = (r) => {
                if (r.tagName === "INPUT" && r.value) return r.value.trim().toLowerCase();
                const fromUtil = utils.getChoiceOptionText ? utils.getChoiceOptionText(r) : "";
                if (fromUtil) return fromUtil.trim().toLowerCase();
                return (r.getAttribute("data-value") || r.getAttribute("aria-label") || r.innerText || r.textContent || "").trim().toLowerCase();
              };
              let target = Array.from(groupRadios).find((r) => {
                const t = getRadioText(r);
                const cleanT = t.replace(/^[a-z]\.\s*/i, "").trim();
                const cleanVal = valLower.replace(/^[a-z]\.\s*/i, "").trim();
                return t === valLower || cleanT === cleanVal || cleanT === valLower || t === cleanVal;
              });
              if (!target) {
                target = Array.from(groupRadios).find((r) => {
                  const cleanT = getRadioText(r).replace(/[–—]/g, "-");
                  const cleanVal = valLower.replace(/[–—]/g, "-");
                  return cleanT.includes(cleanVal) || cleanVal.includes(cleanT);
                });
              }
              if (!target) {
                if (valLower === "yes") {
                  target = Array.from(groupRadios).find((r) => {
                    const t = getRadioText(r);
                    return t === "yes" || t.startsWith("yes") || t.includes("agree") || t.includes("true") || t.includes("willing") || t.includes("comfortable");
                  });
                } else if (valLower === "no") {
                  target = Array.from(groupRadios).find((r) => {
                    const t = getRadioText(r);
                    return t === "no" || t.startsWith("no") || t.includes("none") || t === "0" || t.includes("never") || t.includes("nil");
                  });
                } else if (valLower === "0") {
                  target = Array.from(groupRadios).find((r) => {
                    const t = getRadioText(r);
                    return t === "0" || t.includes("none") || t.includes("zero") || t.includes("nil") || t === "no" || t.startsWith("no");
                  });
                } else if (valLower === "immediate") {
                  target = Array.from(groupRadios).find((r) => {
                    const t = getRadioText(r);
                    return t.includes("immediate") || t.includes("0 days") || t.includes("15 days") || t.includes("< 15") || t === "yes";
                  });
                } else if (valLower === "fresher") {
                  target = Array.from(groupRadios).find((r) => {
                    const t = getRadioText(r);
                    return t.includes("fresher") || t.includes("0 years") || t.includes("0-1") || t.includes("entry");
                  });
                } else if (valLower === "hybrid") {
                  target = Array.from(groupRadios).find((r) => {
                    const t = getRadioText(r);
                    return t.includes("hybrid") || t.includes("office") || t.includes("any") || t.includes("both");
                  });
                } else if (valLower === "male") {
                  target = Array.from(groupRadios).find((r) => {
                    const t = getRadioText(r);
                    return t === "male" || t.startsWith("male");
                  });
                }
              }
              if (!target) {
                target = Array.from(groupRadios).find((r) => {
                  const t = getRadioText(r);
                  return valLower.length >= 2 && (t.includes(valLower) || valLower.includes(t));
                });
              }
              if (target) {
                if (target.tagName === "INPUT") {
                  target.checked = true;
                }
                const clickTarget = target.closest(".docssharedWizToggleLabeledContainer") || target;
                clickTarget.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
                clickTarget.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
                clickTarget.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
                clickTarget.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
                if (typeof clickTarget.click === "function") clickTarget.click();
                if (typeof target.click === "function" && clickTarget !== target) target.click();
                clickTarget.dispatchEvent(new Event("click", { bubbles: true }));
                clickTarget.dispatchEvent(new Event("change", { bubbles: true }));
                if (target.setAttribute) target.setAttribute("aria-checked", "true");
                filledCount++;
                if (confidence === "low") {
                  flagField(target);
                  needsReview.push(item.label || id);
                }
              }
              continue;
            }
            const el = document.querySelector(`[${FIELD_ID_ATTR}="${cssEscape(id)}"]`);
            if (!el) continue;
            if (el.type === "checkbox") {
              const boolVal = value === true || String(value).toLowerCase() === "true" || String(value).toLowerCase() === "yes";
              el.checked = boolVal;
              el.dispatchEvent(new Event("click", { bubbles: true }));
              el.dispatchEvent(new Event("change", { bubbles: true }));
              filledCount++;
            } else if (el.tagName === "SELECT") {
              if (value === "" || value === null || value === void 0) {
                if (item.manualReview || confidence === "low") {
                  flagField(el);
                  const reviewMsg = item.manualReview ? `${item.label || id} \u2014 please fill manually` : item.label || id;
                  if (!needsReview.includes(reviewMsg)) needsReview.push(reviewMsg);
                }
                continue;
              }
              const strVal = String(value).trim();
              if (!strVal) continue;
              const elName = (el.name || "").toLowerCase();
              const elId = (el.id || "").toLowerCase();
              const elLabel = (item.label || "").toLowerCase();
              let effectiveVal = strVal;
              if (/year|grad|passing|passout|duration/i.test(elName + " " + elId + " " + elLabel)) {
                if (effectiveVal === "1970" || effectiveVal === "0") {
                  effectiveVal = "2026";
                }
              }
              const isPlaceholder = (opt) => {
                const t = (opt.textContent || "").trim().toLowerCase();
                const v = (opt.value || "").trim().toLowerCase();
                return !v || v === "0" || /^(?:select|choose|month|year|day|--select--|please select|\s*)$/i.test(t);
              };
              const options = Array.from(el.options);
              const effectiveLower = effectiveVal.toLowerCase();
              let match = options.find((o) => o.value === effectiveVal || o.value.toLowerCase() === effectiveLower);
              if (!match) {
                match = options.find((o) => !isPlaceholder(o) && o.textContent.trim().toLowerCase() === effectiveLower);
              }
              if (!match && effectiveLower.length >= 3) {
                match = options.find((o) => !isPlaceholder(o) && o.textContent.trim().toLowerCase().includes(effectiveLower));
              }
              if (!match && effectiveLower.length >= 2) {
                match = options.find((o) => {
                  if (isPlaceholder(o)) return false;
                  const t = o.textContent.trim().toLowerCase();
                  return t.startsWith(effectiveLower) || effectiveLower.startsWith(t);
                });
              }
              if (match) {
                el.value = match.value;
                el.dispatchEvent(new Event("change", { bubbles: true }));
                filledCount++;
              } else {
                needsReview.push(item.label || id);
              }
            } else if (el.type === "file" || item.value === "UPLOAD_RESUME" || el.querySelector && el.querySelector('input[type="file"]')) {
              const fileInput = el.type === "file" ? el : el.querySelector ? el.querySelector('input[type="file"]') : el;
              if (fileInput && fileInput.type === "file") {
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
              if (value === "" || value === null || value === void 0) {
                if (item.manualReview || confidence === "low") {
                  flagField(el);
                  const reviewMsg = item.manualReview ? `${item.label || id} \u2014 please fill manually` : item.label || id;
                  if (!needsReview.includes(reviewMsg)) needsReview.push(reviewMsg);
                }
                continue;
              }
              const elType = (el.type || "").toLowerCase();
              const elName = (el.name || "").toLowerCase();
              const elPlaceholder = (el.placeholder || "").toLowerCase();
              const elLabel = (item.label || "").toLowerCase();
              const valStr = String(value).trim();
              if (elType === "url" || /linkedin|portfolio|website|github|resumelink/i.test(elName) || /linkedin\.com|github\.com|https?:\/\//i.test(elPlaceholder)) {
                if (valStr && (utils.isValidUrl ? !utils.isValidUrl(valStr) : !/^https?:\/\/|^(?:www\.)?[a-zA-Z0-9_\-]+\.[a-zA-Z]{2,}/i.test(valStr))) {
                  flagField(el);
                  needsReview.push(`${item.label || id} (rejected non-URL value: ${valStr})`);
                  continue;
                }
              }
              if (elType === "tel" || /\b(?:phone|mobile|cell|contact)\b/i.test(elName) || /\b(?:phone|mobile)\b/i.test(elPlaceholder)) {
                if (valStr && (utils.isValidPhone ? !utils.isValidPhone(valStr) : /^https?:\/\//i.test(valStr) || /\.com\b|\/file\/d\//i.test(valStr))) {
                  flagField(el);
                  needsReview.push(`${item.label || id} (rejected URL in phone field)`);
                  continue;
                }
              }
              if (elType === "email" || /\bemail\b/i.test(elName)) {
                if (valStr && (utils.isValidEmail ? !utils.isValidEmail(valStr) : !valStr.includes("@") || /^https?:\/\//i.test(valStr))) {
                  flagField(el);
                  needsReview.push(`${item.label || id} (rejected non-email value: ${valStr})`);
                  continue;
                }
              }
              if (/\b(?:degree|qualification|highest\s*degree)\b/i.test(elName + " " + elLabel) && !/\b(?:gpa|cgpa|grade|percentage|marks)\b/i.test(elName + " " + elLabel)) {
                if (utils.isGpaText ? utils.isGpaText(valStr) : /\b(?:cgpa|gpa|marks|percentage)\b|%/i.test(valStr)) {
                  value = "M.Tech";
                }
              }
              if (/\b(?:major|department|branch|field\s*of\s*study|speciali[sz]ation)\b/i.test(elName + " " + elLabel)) {
                if (utils.isGpaText && utils.isGpaText(valStr)) {
                  value = "Computer Science and Engineering";
                } else if (utils.cleanMajorText) {
                  value = utils.cleanMajorText(valStr);
                }
              }
              if (/\b(?:year|graduation\s*year|grad\s*year|passout\s*year|passing\s*year|start\s*year|from\s*year|to\s*year|end\s*year)\b/i.test(elName + " " + elLabel)) {
                if (valStr === "1970" || valStr === "0") {
                  value = "2026";
                }
              }
              if (/\b(?:programming|coding|scripting|code\s*in)\b/i.test(elName + " " + elLabel)) {
                if (utils.isSpokenLanguageText ? utils.isSpokenLanguageText(valStr) : /\b(?:english|hindi|kannada|telugu|tamil|marathi|french|spanish|german)\b/i.test(valStr)) {
                  value = /\bwhat\s*programming\s*language\b|\bpreferred\s*(?:programming\s*)?language\b|\bprimary\s*language\b/i.test(elName + " " + elLabel) ? "JavaScript" : "JavaScript, Python";
                }
              }
              if (/\b(?:company|employer|organization|organisation|firm|workplace)\b/i.test(elName + " " + elLabel)) {
                const personalDetails = root.JobFill.personalDetails || {};
                const first = (personalDetails["pf-firstname"] || "").trim().toLowerCase();
                const last = (personalDetails["pf-lastname"] || "").trim().toLowerCase();
                const fullName = [first, last].filter(Boolean).join(" ");
                const valLower = String(value).trim().toLowerCase();
                const isNameMatch = fullName && (valLower === fullName || fullName.includes(valLower)) || first && first.length > 2 && valLower.includes(first) || last && last.length > 2 && valLower.includes(last);
                if (isNameMatch) {
                  flagField(el);
                  needsReview.push(`${item.label || id} (rejected candidate name in company field \u2014 fill manually)`);
                  continue;
                }
              }
              setNativeValue(el, String(value));
              filledCount++;
            }
            if (confidence === "low") {
              flagField(el);
              if (!needsReview.includes(item.label || id)) needsReview.push(item.label || id);
            }
          }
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
                if (confidence === "low") {
                  flagField(triggerEl);
                  if (!needsReview.includes(item.label || id)) needsReview.push(item.label || id);
                }
              } else {
                flagField(triggerEl);
                needsReview.push(`${item.label || id} \u2014 dropdown option "${value}" not found, please select manually`);
              }
            }
            return { filledCount, needsReview };
          })();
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
    }
  });

  // src/content/widgets/floating-widget.js
  var require_floating_widget = __commonJS({
    "src/content/widgets/floating-widget.js"(exports, module) {
      (function() {
        const root = typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : self;
        root.JobFill = root.JobFill || {};
        let floatingHost = null;
        let floatingShadow = null;
        let isMinimized = false;
        let isDismissed = false;
        function ensureFloatingHost() {
          if (floatingHost) return floatingHost;
          floatingHost = document.createElement("div");
          floatingHost.id = "jobfill-floating-host";
          floatingHost.style.position = "fixed";
          floatingHost.style.bottom = "20px";
          floatingHost.style.right = "20px";
          floatingHost.style.zIndex = "2147483647";
          floatingHost.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
          floatingShadow = floatingHost.attachShadow({ mode: "open" });
          document.documentElement.appendChild(floatingHost);
          return floatingHost;
        }
        function removeFloatingWidget() {
          if (floatingHost && floatingHost.parentElement) {
            floatingHost.parentElement.removeChild(floatingHost);
            floatingHost = null;
            floatingShadow = null;
          }
        }
        async function renderFloatingWidget(pagePreparedState, onInstantFill) {
          if (isDismissed) return;
          const { showFloatingBtn } = await chrome.storage.local.get("showFloatingBtn");
          if (showFloatingBtn === false) {
            removeFloatingWidget();
            return;
          }
          if (!pagePreparedState || !pagePreparedState.fieldsCount) {
            removeFloatingWidget();
            return;
          }
          ensureFloatingHost();
          const count = pagePreparedState.allValues?.length || pagePreparedState.directCount || pagePreparedState.fieldsCount;
          const css = `
      * { box-sizing: border-box; margin: 0; padding: 0; }
      .jf-widget {
        background: #101826;
        border: 1px solid #24324a;
        border-radius: 24px;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 0 15px rgba(52, 211, 153, 0.15);
        color: #e7edf7;
        font-size: 13px;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 10px 6px 12px;
        transition: all 0.25s ease;
        user-select: none;
      }
      .jf-widget:hover {
        border-color: #34d399;
        box-shadow: 0 12px 30px -5px rgba(0, 0, 0, 0.6), 0 0 20px rgba(52, 211, 153, 0.25);
      }
      .jf-badge-icon {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: linear-gradient(135deg, #34d399, #059669);
        color: #05261c;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        font-weight: bold;
        flex: none;
      }
      .jf-pulse {
        animation: jfPulseAnim 1.6s infinite ease-in-out;
      }
      @keyframes jfPulseAnim {
        0% { transform: scale(0.95); opacity: 0.8; }
        50% { transform: scale(1.08); opacity: 1; }
        100% { transform: scale(0.95); opacity: 0.8; }
      }
      .jf-info {
        display: flex;
        flex-direction: column;
        line-height: 1.2;
        margin-right: 4px;
      }
      .jf-title {
        font-size: 12px;
        font-weight: 600;
        color: #e7edf7;
      }
      .jf-sub {
        font-size: 10px;
        color: #8ea0bd;
      }
      .jf-fill-btn {
        background: linear-gradient(135deg, #34d399, #10b981);
        color: #05261c;
        border: none;
        border-radius: 16px;
        padding: 6px 12px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 4px;
        transition: all 0.2s ease;
        box-shadow: 0 2px 8px rgba(52, 211, 153, 0.3);
      }
      .jf-fill-btn:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(52, 211, 153, 0.45);
      }
      .jf-fill-btn:active {
        transform: translateY(0);
      }
      .jf-fill-btn.preparing {
        background: #1e293b;
        color: #94a3b8;
        box-shadow: none;
        cursor: pointer;
      }
      .jf-tool-btn {
        background: transparent;
        border: none;
        color: #64748b;
        cursor: pointer;
        font-size: 13px;
        width: 18px;
        height: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: color 0.15s;
      }
      .jf-tool-btn:hover {
        color: #e7edf7;
      }
      .jf-mini-pill {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: #101826;
        border: 2px solid #34d399;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4), 0 0 12px rgba(52, 211, 153, 0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: #34d399;
        font-size: 16px;
        font-weight: bold;
        transition: transform 0.2s;
      }
      .jf-mini-pill:hover {
        transform: scale(1.1);
      }
    `;
          if (isMinimized) {
            floatingShadow.innerHTML = `
        <style>${css}</style>
        <div class="jf-mini-pill" id="jfExpandBtn" title="JobFill AI (${count} fields ready)">\u26A1</div>
      `;
            floatingShadow.getElementById("jfExpandBtn").addEventListener("click", () => {
              isMinimized = false;
              renderFloatingWidget(pagePreparedState, onInstantFill);
            });
            return;
          }
          const isFilled = pagePreparedState.status === "filled";
          const isPreparing = pagePreparedState.status === "preparing";
          let statusText = "";
          let btnText = "";
          if (isFilled) {
            statusText = `All fields populated`;
            btnText = `\u26A1 Re-Fill`;
          } else if (isPreparing) {
            const remaining = pagePreparedState.unfilledCount !== void 0 ? pagePreparedState.unfilledCount : pagePreparedState.fieldsCount;
            statusText = `Preparing ${remaining} fields\u2026`;
            btnText = `\u26A1 Fill Direct`;
          } else {
            const remaining = pagePreparedState.unfilledCount !== void 0 ? pagePreparedState.unfilledCount : pagePreparedState.allValues.length || count;
            statusText = `${remaining} fields ready to fill`;
            btnText = `\u26A1 Fill Now`;
          }
          floatingShadow.innerHTML = `
      <style>${css}</style>
      <div class="jf-widget">
        <div class="jf-badge-icon ${isPreparing ? "jf-pulse" : ""}">\u26A1</div>
        <div class="jf-info">
          <span class="jf-title">JobFill AI</span>
          <span class="jf-sub" id="jfStatusText">${statusText}</span>
        </div>
        <button class="jf-fill-btn ${isPreparing ? "preparing" : ""}" id="jfInstantBtn">
          ${btnText}
        </button>
        <button class="jf-tool-btn" id="jfMinBtn" title="Minimize">\u2212</button>
        <button class="jf-tool-btn" id="jfCloseBtn" title="Dismiss">\xD7</button>
      </div>
    `;
          floatingShadow.getElementById("jfInstantBtn").addEventListener("click", () => {
            if (typeof onInstantFill === "function") onInstantFill();
          });
          floatingShadow.getElementById("jfMinBtn").addEventListener("click", () => {
            isMinimized = true;
            renderFloatingWidget(pagePreparedState, onInstantFill);
          });
          floatingShadow.getElementById("jfCloseBtn").addEventListener("click", () => {
            isDismissed = true;
            removeFloatingWidget();
          });
        }
        function updateFloatingWidgetFilling() {
          if (!floatingShadow) return;
          const btn = floatingShadow.getElementById("jfInstantBtn");
          const statusText = floatingShadow.getElementById("jfStatusText");
          if (btn) {
            btn.textContent = "Filling\u2026";
            btn.disabled = true;
          }
          if (statusText) statusText.textContent = "Filling form fields\u2026";
        }
        function updateFloatingWidgetFilled(filledCount) {
          if (!floatingShadow) return;
          const btn = floatingShadow.getElementById("jfInstantBtn");
          const statusText = floatingShadow.getElementById("jfStatusText");
          if (btn) {
            btn.textContent = `\u2705 Filled (${filledCount})`;
            btn.disabled = false;
            setTimeout(() => {
              if (btn) btn.textContent = "\u26A1 Re-Fill";
            }, 3500);
          }
          if (statusText) statusText.textContent = `All fields populated (${filledCount} filled)`;
        }
        function updateFloatingWidgetError(errMsg) {
          if (!floatingShadow) return;
          const btn = floatingShadow.getElementById("jfInstantBtn");
          const statusText = floatingShadow.getElementById("jfStatusText");
          if (btn) {
            btn.textContent = "Retry";
            btn.disabled = false;
          }
          if (statusText) statusText.textContent = "Could not fill: " + (errMsg || "Error");
        }
        root.JobFill.Widget = {
          renderFloatingWidget,
          removeFloatingWidget,
          updateFloatingWidgetFilling,
          updateFloatingWidgetFilled,
          updateFloatingWidgetError,
          getHost: () => floatingHost,
          resetDismissed: () => {
            isDismissed = false;
          }
        };
      })();
      module.exports = globalThis.JobFill.Widget;
    }
  });

  // src/content/filler/inline-filler.js
  var require_inline_filler = __commonJS({
    "src/content/filler/inline-filler.js"(exports, module) {
      (function() {
        require_utils();
        require_field_scanner();
        require_label_detector();
        require_direct_filler();
        require_dom_filler();
        const root = typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : self;
        root.JobFill = root.JobFill || {};
        const utils = root.JobFill.Utils || {};
        let isEnabled = true;
        let overlayHost = null;
        let overlayShadow = null;
        const activeButtons = /* @__PURE__ */ new Map();
        let animationFrameId = null;
        function ensureOverlayHost() {
          if (overlayHost && overlayHost.isConnected) return overlayHost;
          overlayHost = document.createElement("div");
          overlayHost.id = "jobfill-inline-host";
          overlayHost.style.position = "absolute";
          overlayHost.style.top = "0px";
          overlayHost.style.left = "0px";
          overlayHost.style.width = "100%";
          overlayHost.style.height = "100%";
          overlayHost.style.pointerEvents = "none";
          overlayHost.style.zIndex = "2147483646";
          overlayShadow = overlayHost.attachShadow({ mode: "open" });
          const style = document.createElement("style");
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
            btn.style.display = "none";
            return;
          }
          const rect = el.getBoundingClientRect();
          if (rect.width < 50 || rect.height < 18) {
            btn.style.display = "none";
            return;
          }
          btn.style.display = "flex";
          const isTextarea = el.tagName === "TEXTAREA";
          const pageX = rect.left + window.scrollX;
          const pageY = rect.top + window.scrollY;
          const btnX = pageX + rect.width - 28;
          const btnY = isTextarea ? pageY + 6 : pageY + (rect.height - 22) / 2;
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
          btn.classList.add("loading");
          btn.textContent = "\u23F3";
          try {
            const id = scanner.assignId(el, 0);
            const label = (detector.labelFor ? detector.labelFor(el) : "") || el.name || el.placeholder || "Field";
            let tag = el.tagName.toLowerCase();
            const type = (el.type || "text").toLowerCase();
            const preparedState = root.JobFill.getPreparedState ? root.JobFill.getPreparedState() : null;
            const scannedField = preparedState?.lastScan?.fields?.find((f) => f.id === id);
            let options = scannedField?.options ? [...scannedField.options] : [];
            if (scannedField?.tag) tag = scannedField.tag;
            if (!options.length) {
              if (el.tagName === "SELECT") {
                options = Array.from(el.options || []).map((o) => ({
                  value: o.value,
                  text: (o.text || o.textContent || o.value || "").trim()
                })).filter((o) => o.text && o.value);
              } else {
                const card = el.closest('[role="listitem"], [role="radiogroup"], [role="group"], fieldset, .geS5n, .Qr7Oae');
                if (card) {
                  const utils2 = root.JobFill.Utils || {};
                  const choiceEls = Array.from(card.querySelectorAll('[role="radio"], [role="checkbox"], input[type="radio"], input[type="checkbox"]'));
                  if (choiceEls.length) {
                    options = choiceEls.map((c) => {
                      const text = (utils2.getChoiceOptionText ? utils2.getChoiceOptionText(c) : "") || (c.value || c.innerText || "").trim();
                      return { value: text, text };
                    }).filter((o) => o.text);
                    if (card.querySelector('[role="radio"], input[type="radio"]')) tag = "radio-group";
                    else if (card.querySelector('[role="checkbox"], input[type="checkbox"]')) tag = "checkbox-group";
                  }
                }
              }
            }
            const field = {
              id,
              label,
              tag,
              type,
              placeholder: el.placeholder || "",
              options: options.length ? options : void 0
            };
            let targetValue = null;
            if (preparedState && preparedState.allValues) {
              const found = preparedState.allValues.find((v) => v.id === id);
              if (found && found.value) {
                targetValue = found.value;
              }
            }
            const stored = await chrome.storage.local.get(["personalDetails", "structuredProfile", "resumeText"]);
            const personalDetails = stored.personalDetails || {};
            const structuredProfile = stored.structuredProfile || { experiences: [], education: [] };
            if (!targetValue) {
              const direct = directFiller.tryDirectFill(field, personalDetails, structuredProfile);
              if (direct && direct.value) {
                targetValue = direct.value;
              }
            }
            if (!targetValue && stored.resumeText) {
              let fullResumeText = stored.resumeText;
              const detailsList = [];
              for (const [k, v] of Object.entries(personalDetails)) {
                if (v && typeof v === "string") detailsList.push(`${k}: ${v}`);
              }
              if (detailsList.length) fullResumeText += "\n\nPERSONAL DETAILS:\n" + detailsList.join("\n");
              const aiResponse = await new Promise((resolve) => {
                chrome.runtime.sendMessage({
                  type: "JOBFILL_GET_VALUES",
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
              if (options.length || tag === "radio-group" || tag === "checkbox-group" || el.tagName === "SELECT") {
                domFiller.applyValues([{ id, value: targetValue, label: field.label }], null);
              }
              if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
                domFiller.setNativeValue(el, String(targetValue));
              }
              btn.classList.remove("loading");
              btn.classList.add("success");
              btn.textContent = "\u2705";
              const originalBorder = el.style.borderColor;
              const originalBoxShadow = el.style.boxShadow;
              el.style.transition = "border-color 0.25s, box-shadow 0.25s";
              el.style.borderColor = "#34d399";
              el.style.boxShadow = "0 0 10px rgba(52, 211, 153, 0.45)";
              setTimeout(() => {
                el.style.borderColor = originalBorder;
                el.style.boxShadow = originalBoxShadow;
                btn.classList.remove("success");
                btn.textContent = "\u26A1";
              }, 2200);
            } else {
              btn.classList.remove("loading");
              btn.textContent = "\u2753";
              setTimeout(() => {
                btn.textContent = "\u26A1";
              }, 2e3);
            }
          } catch (err) {
            console.error("JobFill AI: Error filling single field:", err);
            btn.classList.remove("loading");
            btn.textContent = "\u274C";
            setTimeout(() => {
              btn.textContent = "\u26A1";
            }, 2e3);
          }
        }
        function attachButtonToField(el) {
          if (activeButtons.has(el)) return;
          ensureOverlayHost();
          const btn = document.createElement("button");
          btn.className = "jf-inline-btn";
          btn.type = "button";
          btn.textContent = "\u26A1";
          btn.title = "JobFill: Fill this field (\u26A1)";
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            fillSingleField(el, btn);
          });
          el.addEventListener("focus", () => btn.classList.add("focused"));
          el.addEventListener("blur", () => btn.classList.remove("focused"));
          activeButtons.set(el, btn);
          overlayShadow.appendChild(btn);
          updateButtonPosition(el, btn);
        }
        function isFillableInputElement(el) {
          if (!el || el.disabled || el.readOnly) return false;
          const tag = el.tagName.toLowerCase();
          if (tag === "textarea") return true;
          if (tag === "input") {
            const type = (el.type || "text").toLowerCase();
            return ["text", "email", "tel", "url", "number", "date", "search"].includes(type);
          }
          return false;
        }
        async function refreshInlineButtons() {
          if (!isEnabled) {
            removeOverlayHost();
            return;
          }
          const { showInlineButtons } = await chrome.storage.local.get("showInlineButtons");
          if (showInlineButtons === false) {
            removeOverlayHost();
            return;
          }
          for (const [el, btn] of activeButtons.entries()) {
            if (!el.isConnected) {
              btn.remove();
              activeButtons.delete(el);
            }
          }
          const candidates = Array.from(document.querySelectorAll("input, textarea")).filter(isFillableInputElement);
          for (const el of candidates) {
            if (utils.isVisible(el)) {
              attachButtonToField(el);
            }
          }
          scheduleReposition();
        }
        function initListeners() {
          window.addEventListener("scroll", scheduleReposition, { passive: true, capture: true });
          window.addEventListener("resize", scheduleReposition, { passive: true });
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
    }
  });

  // src/content/index.js
  var require_index = __commonJS({
    "src/content/index.js"(exports, module) {
      require_utils();
      require_rules();
      require_label_detector();
      require_field_scanner();
      require_direct_filler();
      require_dom_filler();
      require_floating_widget();
      require_inline_filler();
      (function() {
        if (window.__jobfillInjected) return;
        window.__jobfillInjected = true;
        const root = typeof window !== "undefined" ? window : globalThis;
        root.JobFill = root.JobFill || {};
        const scanner = root.JobFill.FieldScanner;
        const directFiller = root.JobFill.DirectFiller;
        const domFiller = root.JobFill.DOMFiller;
        const widget = root.JobFill.Widget;
        const inlineFiller = root.JobFill.InlineFiller;
        let pagePreparedState = {
          status: "idle",
          // 'idle' | 'preparing' | 'ready' | 'filled'
          fieldsCount: 0,
          directCount: 0,
          aiCount: 0,
          directValues: [],
          aiValues: [],
          allValues: [],
          resumeFile: null,
          lastScan: null,
          scanHash: ""
        };
        root.JobFill.getPreparedState = () => pagePreparedState;
        let isFillInProgress = false;
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
          if (message.type === "JOBFILL_GET_PREPARED_STATE") {
            sendResponse(pagePreparedState);
            return true;
          }
          if (message.type === "JOBFILL_APPLY_PREPARED") {
            triggerInstantFill().then(sendResponse);
            return true;
          }
          if (message.type === "JOBFILL_TRIGGER_INSTANT_FILL") {
            triggerInstantFill().then(sendResponse);
            return true;
          }
          if (message.type === "JOBFILL_FILL_ALL") {
            executeFullFormFill(message).then(sendResponse);
            return true;
          }
          if (message.type === "JOBFILL_SCAN") {
            sendResponse(scanner.scanFields());
            return true;
          }
          if (message.type === "JOBFILL_APPLY") {
            const res = domFiller.applyValues(message.values || [], message.resumeFile || null);
            if (widget) widget.updateFloatingWidgetFilled(res.filledCount);
            sendResponse(res);
            return true;
          }
          if (message.type === "JOBFILL_EXPAND_SECTIONS") {
            domFiller.expandSections(message.experienceCount || 0, message.educationCount || 0).then(sendResponse).catch((err) => sendResponse({ error: err.message }));
            return true;
          }
          if (message.type === "JOBFILL_TOGGLE_FLOATING_BTN") {
            if (widget) {
              if (message.enabled) {
                widget.resetDismissed();
                widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
              } else {
                widget.removeFloatingWidget();
              }
            }
            sendResponse({ ok: true });
            return true;
          }
          if (message.type === "JOBFILL_TOGGLE_INLINE_BTNS") {
            if (inlineFiller) {
              inlineFiller.toggle(message.enabled);
            }
            sendResponse({ ok: true });
            return true;
          }
        });
        async function autoPreparePage() {
          if (isFillInProgress) return;
          try {
            const scan = scanner.scanFields();
            if (!scan.fields.length) {
              if (widget) widget.removeFloatingWidget();
              pagePreparedState.status = "idle";
              return;
            }
            if (inlineFiller) {
              inlineFiller.refresh();
            }
            const emptyFields = scan.fields.filter(scanner.isFieldEmpty);
            const totalCount = scan.fields.length;
            const unfilledCount = emptyFields.length;
            const filledCount = totalCount - unfilledCount;
            if (unfilledCount === 0 && totalCount > 0) {
              pagePreparedState.status = "filled";
              pagePreparedState.fieldsCount = totalCount;
              pagePreparedState.unfilledCount = 0;
              pagePreparedState.filledCount = totalCount;
              if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
              return;
            }
            if (pagePreparedState.status === "filled" && unfilledCount === 0) {
              if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
              return;
            }
            const currentHash = scan.fields.map((f) => f.id + f.label).join("|") + `::empty=${unfilledCount}`;
            if (pagePreparedState.scanHash === currentHash && (pagePreparedState.status === "ready" || pagePreparedState.status === "filled")) {
              if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
              return;
            }
            pagePreparedState.scanHash = currentHash;
            pagePreparedState.lastScan = scan;
            pagePreparedState.fieldsCount = totalCount;
            pagePreparedState.unfilledCount = unfilledCount;
            pagePreparedState.filledCount = filledCount;
            const stored = await chrome.storage.local.get([
              "personalDetails",
              "structuredProfile",
              "resumeText",
              "resumeFile",
              "showFloatingBtn"
            ]);
            const personalDetails = stored.personalDetails || {};
            root.JobFill.personalDetails = personalDetails;
            const structuredProfile = stored.structuredProfile || { experiences: [], education: [] };
            const resumeText = (stored.resumeText || "").trim();
            const resumeFile = stored.resumeFile || null;
            pagePreparedState.resumeFile = resumeFile;
            const directValues = [];
            const aiFields = [];
            for (const field of scan.fields) {
              const direct = directFiller.tryDirectFill(field, personalDetails, structuredProfile);
              if (direct) {
                directValues.push(direct);
              } else {
                aiFields.push(field);
              }
            }
            pagePreparedState.directValues = directValues;
            pagePreparedState.directCount = directValues.length;
            pagePreparedState.aiCount = aiFields.length;
            if (aiFields.length === 0) {
              pagePreparedState.allValues = directValues;
              pagePreparedState.status = "ready";
              if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
              return;
            }
            pagePreparedState.allValues = [...directValues];
            pagePreparedState.status = "preparing";
            if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
            if (!resumeText) {
              pagePreparedState.status = "ready";
              if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
              return;
            }
            let fullResumeText = resumeText;
            const detailsList = [];
            for (const [k, v] of Object.entries(personalDetails)) {
              if (v && typeof v === "string") detailsList.push(`${k}: ${v}`);
            }
            if (detailsList.length) {
              fullResumeText += "\n\nPERSONAL DETAILS:\n" + detailsList.join("\n");
            }
            chrome.runtime.sendMessage({
              type: "JOBFILL_PRECOMPUTE",
              resumeText: fullResumeText,
              fields: aiFields,
              pageContext: { title: scan.pageTitle, url: scan.pageUrl },
              structuredProfile
            }, (response) => {
              if (chrome.runtime.lastError || !response || response.error) {
                pagePreparedState.status = "ready";
                if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
                return;
              }
              const aiValues = response.values || [];
              pagePreparedState.aiValues = aiValues;
              pagePreparedState.allValues = [...directValues, ...aiValues];
              const remainingEmpty = scan.fields.filter(scanner.isFieldEmpty);
              if (remainingEmpty.length === 0 && scan.fields.length > 0) {
                pagePreparedState.status = "filled";
              } else {
                pagePreparedState.status = "ready";
              }
              if (widget) widget.renderFloatingWidget(pagePreparedState, triggerInstantFill);
            });
          } catch (err) {
            console.error("JobFill AI: autoPreparePage error:", err);
          }
        }
        async function executeFullFormFill(message = {}) {
          if (isFillInProgress) return { filledCount: 0, directFilled: 0, aiFilled: 0, needsReview: [] };
          isFillInProgress = true;
          if (widget) widget.updateFloatingWidgetFilling();
          try {
            const stored = await chrome.storage.local.get([
              "personalDetails",
              "structuredProfile",
              "resumeText",
              "resumeFile"
            ]);
            const personalDetails = message.personalDetails || stored.personalDetails || {};
            const structuredProfile = message.structuredProfile || stored.structuredProfile || {};
            const resumeText = (message.resumeText || stored.resumeText || "").trim();
            const resumeFile = message.resumeFile || stored.resumeFile || null;
            if (structuredProfile.experiences?.length || structuredProfile.education?.length) {
              await domFiller.expandSections(structuredProfile.experiences?.length || 0, structuredProfile.education?.length || 0);
            }
            const scan = scanner.scanFields();
            if (!scan.fields || !scan.fields.length) {
              return { filledCount: 0, directFilled: 0, aiFilled: 0, error: "No fillable fields found on this page." };
            }
            const directValues = [];
            const aiQueue = [];
            for (const field of scan.fields) {
              const directResult = directFiller.tryDirectFill(field, personalDetails, structuredProfile);
              if (directResult && directResult.value) {
                directValues.push(directResult);
              } else {
                aiQueue.push(field);
              }
            }
            let directFilled = 0;
            if (directValues.length > 0) {
              const directRes = await Promise.resolve(domFiller.applyValues(directValues, resumeFile));
              directFilled = directRes ? directRes.filledCount : directValues.length;
            }
            let aiFilled = 0;
            let aiError = null;
            if (aiQueue.length > 0 && resumeText) {
              let fullResumeText = resumeText;
              const detailsList = [];
              for (const [k, v] of Object.entries(personalDetails)) {
                if (v && typeof v === "string") detailsList.push(`${k}: ${v}`);
              }
              if (detailsList.length) fullResumeText += "\n\nPERSONAL DETAILS:\n" + detailsList.join("\n");
              for (const field of aiQueue) {
                try {
                  const aiResponse = await new Promise((resolve) => {
                    chrome.runtime.sendMessage({
                      type: "JOBFILL_GET_VALUES",
                      resumeText: fullResumeText,
                      fields: [field],
                      pageContext: { title: scan.pageTitle, url: scan.pageUrl },
                      structuredProfile
                    }, resolve);
                  });
                  if (aiResponse && aiResponse.values && aiResponse.values.length > 0) {
                    const applyRes = await Promise.resolve(domFiller.applyValues(aiResponse.values, resumeFile));
                    if (applyRes && applyRes.filledCount > 0) {
                      aiFilled++;
                    }
                  } else if (aiResponse && aiResponse.error) {
                    aiError = aiResponse.error;
                  }
                } catch (fieldErr) {
                  console.warn(`JobFill AI: Error processing field "${field.label}":`, fieldErr);
                  aiError = fieldErr.message;
                }
              }
            }
            const totalFilled = directFilled + aiFilled;
            pagePreparedState.status = "filled";
            pagePreparedState.unfilledCount = 0;
            if (widget) widget.updateFloatingWidgetFilled(totalFilled);
            return {
              filledCount: totalFilled,
              directFilled,
              aiFilled,
              aiError
            };
          } catch (err) {
            console.error("JobFill AI: executeFullFormFill error:", err);
            if (widget) widget.updateFloatingWidgetError(err.message);
            return { filledCount: 0, error: err.message };
          } finally {
            setTimeout(() => {
              isFillInProgress = false;
            }, 1e3);
          }
        }
        async function triggerInstantFill() {
          if (isFillInProgress) return { filledCount: 0, needsReview: [] };
          isFillInProgress = true;
          if (widget) widget.updateFloatingWidgetFilling();
          try {
            const stored = await chrome.storage.local.get(["resumeFile", "personalDetails"]);
            if (stored.personalDetails) root.JobFill.personalDetails = stored.personalDetails;
            const resumeFile = stored.resumeFile || pagePreparedState.resumeFile || null;
            const structuredProfile = (await chrome.storage.local.get("structuredProfile")).structuredProfile || {};
            if (structuredProfile.experiences?.length || structuredProfile.education?.length) {
              await domFiller.expandSections(structuredProfile.experiences?.length || 0, structuredProfile.education?.length || 0);
            }
            const valuesToApply = pagePreparedState.allValues.length > 0 ? pagePreparedState.allValues : pagePreparedState.directValues;
            const res = await Promise.resolve(domFiller.applyValues(valuesToApply, resumeFile));
            pagePreparedState.status = "filled";
            pagePreparedState.unfilledCount = 0;
            if (widget) widget.updateFloatingWidgetFilled(res.filledCount);
            return res;
          } catch (err) {
            console.error("JobFill AI instant fill error:", err);
            if (widget) widget.updateFloatingWidgetError(err.message);
            return { filledCount: 0, error: err.message };
          } finally {
            setTimeout(() => {
              isFillInProgress = false;
            }, 1200);
          }
        }
        let debounceTimer = null;
        const observer = new MutationObserver((mutations) => {
          if (isFillInProgress) return;
          let hasRelevantFormChange = false;
          const floatingHost = widget?.getHost ? widget.getHost() : null;
          for (const m of mutations) {
            if (floatingHost && (m.target === floatingHost || floatingHost.contains(m.target))) {
              continue;
            }
            for (const node of m.addedNodes) {
              if (node.nodeType === 1) {
                if (node.id === "jobfill-floating-host" || node.id === "jobfill-inline-host" || node.closest?.("#jobfill-floating-host") || node.closest?.("#jobfill-inline-host")) {
                  continue;
                }
                if (node.matches?.('input, select, textarea, [role="radiogroup"]') || node.querySelector?.('input, select, textarea, [role="radiogroup"]')) {
                  hasRelevantFormChange = true;
                  break;
                }
              }
            }
            if (hasRelevantFormChange) break;
          }
          if (hasRelevantFormChange) {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
              autoPreparePage();
            }, 900);
          }
        });
        observer.observe(document.body || document.documentElement, {
          childList: true,
          subtree: true
        });
        if (document.readyState === "loading") {
          document.addEventListener("DOMContentLoaded", () => {
            setTimeout(autoPreparePage, 400);
          });
        } else {
          setTimeout(autoPreparePage, 400);
        }
        chrome.storage.onChanged.addListener((changes, area) => {
          if (area === "local" && (changes.personalDetails || changes.structuredProfile || changes.resumeText || changes.showFloatingBtn || changes.showInlineButtons)) {
            if (changes.showInlineButtons && inlineFiller) {
              inlineFiller.toggle(changes.showInlineButtons.newValue !== false);
            }
            pagePreparedState.scanHash = "";
            autoPreparePage();
          }
        });
      })();
      module.exports = globalThis.JobFill;
    }
  });
  require_index();
})();
