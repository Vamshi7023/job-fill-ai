importScripts('env-keys.generated.js');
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

  // src/background/llm/llm-client.js
  var require_llm_client = __commonJS({
    "src/background/llm/llm-client.js"(exports, module) {
      (function() {
        const root = typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : self;
        root.JobFill = root.JobFill || {};
        const GEMINI_MODELS = [
          "gemini-3.5-flash-lite",
          "gemini-3.8-flash"
        ];
        const OPENROUTER_MODELS = ["openrouter/free"];
        const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
        function normalizeKeys(candidates, isValid) {
          return [...new Set((candidates || []).filter((key) => typeof key === "string").map((key) => key.trim()).filter((key) => key && isValid(key)))];
        }
        async function getGeminiKeys() {
          const envKeys = normalizeKeys(root.JobFill.EnvKeys?.geminiApiKeys, (key) => key.length >= 15);
          if (envKeys.length) return envKeys;
          try {
            const stored = await chrome.storage.local.get(["geminiApiKeys", "geminiApiKey", "apiKey"]);
            const candidates = [];
            if (Array.isArray(stored.geminiApiKeys)) candidates.push(...stored.geminiApiKeys);
            else if (typeof stored.geminiApiKeys === "string") candidates.push(...stored.geminiApiKeys.split("\n"));
            if (typeof stored.geminiApiKey === "string") candidates.push(...stored.geminiApiKey.split("\n"));
            if (typeof stored.apiKey === "string") candidates.push(...stored.apiKey.split("\n"));
            return normalizeKeys(
              candidates.map((key) => typeof key === "string" ? key.replace(/['"\r\s]/g, "") : key),
              (key) => key.length >= 15
            );
          } catch (err) {
            console.error("JobFill AI: Could not read Gemini API keys from extension storage.", err);
            throw new Error("Could not read API keys. Please reload the extension and try again.");
          }
        }
        async function fetchLLMCompletion({ systemInstruction, userPrompt, maxOutputTokens = 2500 }) {
          let lastError = null;
          async function tryGemini(validGeminiKeys) {
            if (!validGeminiKeys || !validGeminiKeys.length) return null;
            console.log(`\u26A1 JobFill AI: Trying Gemini (${validGeminiKeys.length} key(s))...`);
            for (const apiKey of validGeminiKeys) {
              for (const model of GEMINI_MODELS) {
                const url = `${API_BASE}/${model}:generateContent?key=${apiKey}`;
                const body = {
                  contents: [{ role: "user", parts: [{ text: userPrompt }] }],
                  generationConfig: { maxOutputTokens: Math.min(maxOutputTokens || 2500, 4e3) }
                };
                if (systemInstruction) {
                  body.system_instruction = { parts: [{ text: systemInstruction }] };
                }
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 2e4);
                try {
                  const res = await fetch(url, {
                    method: "POST",
                    signal: controller.signal,
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(body)
                  });
                  if (!res.ok) {
                    const text = await res.text().catch(() => "");
                    console.warn(`JobFill AI: Gemini ${model} error (${res.status}): ${text.slice(0, 200)}`);
                    if (text.includes("API_KEY_INVALID")) {
                      lastError = new Error("Invalid Gemini API key. Please check your key in extension settings.");
                    } else if (res.status === 429) {
                      lastError = new Error("Gemini API quota or rate limit reached. Wait and retry, or use another API key.");
                    } else if (res.status === 403) {
                      lastError = new Error("Gemini API access denied. Check that the key is active and the Gemini API is enabled.");
                    } else if (res.status === 404) {
                      lastError = new Error(`Gemini model ${model} is unavailable for this API key.`);
                    } else {
                      lastError = new Error(`Gemini ${model} API error (${res.status}): ${text.slice(0, 150)}`);
                    }
                    if (text.includes("API_KEY_INVALID") || res.status === 403) break;
                    continue;
                  }
                  const data = await res.json();
                  const candidate = data.candidates && data.candidates[0];
                  const textPart = candidate && candidate.content && candidate.content.parts && candidate.content.parts.find((p) => p.text);
                  if (!textPart || !textPart.text) {
                    lastError = new Error(`Gemini ${model} returned an empty response.`);
                    continue;
                  }
                  console.log(`\u2705 JobFill AI: Generated successfully via Gemini (${model})!`);
                  return textPart.text;
                } catch (err) {
                  if (err.name === "AbortError") {
                    lastError = new Error(`Gemini ${model} request timed out.`);
                  } else {
                    lastError = err;
                  }
                  console.warn(`JobFill AI: Gemini ${model} request failed:`, lastError.message);
                } finally {
                  clearTimeout(timeoutId);
                }
              }
            }
            return null;
          }
          async function tryOpenRouter() {
            let openRouterKeys = normalizeKeys(
              root.JobFill.EnvKeys?.openrouterApiKeys,
              (key) => key.startsWith("sk-or-")
            );
            if (!openRouterKeys.length) {
              const stored = await chrome.storage.local.get(["openrouterApiKeys", "openrouterApiKey"]);
              const savedKeys = Array.isArray(stored.openrouterApiKeys) ? stored.openrouterApiKeys : typeof stored.openrouterApiKeys === "string" ? stored.openrouterApiKeys.split("\n") : [];
              if (typeof stored.openrouterApiKey === "string") savedKeys.push(...stored.openrouterApiKey.split("\n"));
              openRouterKeys = normalizeKeys(savedKeys, (key) => key.startsWith("sk-or-"));
            }
            if (!openRouterKeys.length) {
              lastError = new Error("No OpenRouter API key is configured. Add a Gemini or OpenRouter API key in extension settings.");
              return null;
            }
            const requestedTokens = Math.min(maxOutputTokens || 1200, 1200);
            const url = "https://openrouter.ai/api/v1/chat/completions";
            const messages = [];
            if (systemInstruction) messages.push({ role: "system", content: systemInstruction });
            messages.push({ role: "user", content: userPrompt });
            async function tryModel(model, apiKey) {
              const controller = new AbortController();
              const timeoutId = setTimeout(() => controller.abort(), 2e4);
              try {
                const res = await fetch(url, {
                  method: "POST",
                  signal: controller.signal,
                  headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": "https://github.com/job-fill-ai",
                    "X-Title": "JobFill AI"
                  },
                  body: JSON.stringify({ model, messages, max_tokens: requestedTokens, temperature: 0.2 })
                });
                if (!res.ok) {
                  const errText = await res.text().catch(() => "");
                  const retryable = res.status === 429 || res.status >= 500;
                  if (res.status === 402 || errText.toLowerCase().includes("credit") || errText.toLowerCase().includes("afford")) {
                    lastError = new Error("OpenRouter credit limit reached. Use a valid Gemini API key or check your OpenRouter account.");
                  } else if (res.status === 401) {
                    lastError = new Error("Invalid OpenRouter API key. Please verify in settings.");
                  } else if (res.status === 429) {
                    lastError = new Error("OpenRouter free-model rate limit reached. Wait a few minutes or use a Gemini API key.");
                  } else {
                    lastError = new Error(`OpenRouter request failed (${res.status}): ${errText.slice(0, 180)}`);
                  }
                  return { text: null, retryable };
                }
                const data = await res.json();
                const choice = data.choices && data.choices[0];
                const text = choice?.message?.content || choice?.message?.reasoning;
                if (!text) {
                  lastError = new Error("OpenRouter returned an empty response.");
                  return { text: null, retryable: false };
                }
                return { text, retryable: false };
              } catch (err) {
                const retryable = err.name === "AbortError" || err instanceof TypeError;
                lastError = err.name === "AbortError" ? new Error(`OpenRouter request for ${model} timed out.`) : new Error(`OpenRouter request failed: ${err.message}`);
                return { text: null, retryable };
              } finally {
                clearTimeout(timeoutId);
              }
            }
            for (const apiKey of openRouterKeys.slice(0, 3)) {
              for (let attempt = 0; attempt < 2; attempt++) {
                const result = await tryModel(OPENROUTER_MODELS[0], apiKey);
                if (result.text) {
                  console.log("\u2705 JobFill AI: Generated successfully via OpenRouter!");
                  return result.text;
                }
                if (lastError?.message.includes("Invalid OpenRouter API key")) break;
                if (attempt === 0 && result.retryable) {
                  await new Promise((resolve) => setTimeout(resolve, 1e3));
                } else {
                  break;
                }
              }
            }
            return null;
          }
          const geminiKeys = await getGeminiKeys();
          if (geminiKeys.length > 0) {
            let geminiError = null;
            const geminiRes = await tryGemini(geminiKeys);
            if (geminiRes) return geminiRes;
            geminiError = lastError;
            console.warn("JobFill AI: Gemini failed, trying OpenRouter fallback...", geminiError);
            const openRouterRes = await tryOpenRouter();
            if (openRouterRes) return openRouterRes;
            if (geminiError) {
              const fallbackError = lastError;
              if (fallbackError) {
                throw new Error(`Gemini failed: ${geminiError.message || String(geminiError)} OpenRouter fallback failed: ${fallbackError.message}`);
              }
              throw new Error(`Gemini failed: ${geminiError.message || String(geminiError)}`);
            }
          } else {
            const openRouterRes = await tryOpenRouter();
            if (openRouterRes) return openRouterRes;
            if (lastError) throw lastError;
          }
          throw new Error("Add a Gemini or OpenRouter API key in extension settings to use AI autofill.");
        }
        root.JobFill.LLM = {
          fetchLLMCompletion,
          GEMINI_MODELS,
          OPENROUTER_MODELS
        };
      })();
      module.exports = globalThis.JobFill.LLM;
    }
  });

  // src/background/parser/resume-parser.js
  var require_resume_parser = __commonJS({
    "src/background/parser/resume-parser.js"(exports, module) {
      (function() {
        require_llm_client();
        const root = typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : self;
        root.JobFill = root.JobFill || {};
        function extractSkillsLocally(resumeText) {
          if (!resumeText) return [];
          const lines = resumeText.split(/\r?\n/);
          const skills = [];
          let inSkillsSection = false;
          const sectionHeaderRegex = /^(?:technical\s+)?skills\b|^skills\s*(?:&|and)\s*technologies\b|^technologies\b|^core\s+competencies\b|^tools\s*(?:&|and)\s*technologies\b/i;
          const stopHeaderRegex = /^(?:work\s+)?experience\b|^employment\b|^education\b|^projects\b|^certifications?\b|^summary\b|^objective\b|^achievements?\b|^awards?\b/i;
          for (let line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            const cleanHeader = trimmed.replace(/^[\s#*_\-=:]+|[\s#*_\-=:]+$/g, "");
            if (sectionHeaderRegex.test(cleanHeader)) {
              inSkillsSection = true;
              const colonIdx = trimmed.indexOf(":");
              if (colonIdx !== -1) {
                const afterColon = trimmed.slice(colonIdx + 1).trim();
                if (afterColon) {
                  afterColon.split(/[,|•·\t/]+/).forEach((s) => {
                    const item = s.trim().replace(/^[-*•·]\s*/, "");
                    if (item && item.length < 50 && !skills.includes(item)) skills.push(item);
                  });
                }
              }
              continue;
            }
            if (inSkillsSection) {
              if (stopHeaderRegex.test(cleanHeader) && cleanHeader.length < 40) {
                break;
              }
              let content = trimmed;
              const colonIdx = content.indexOf(":");
              if (colonIdx !== -1 && colonIdx < 30) {
                content = content.slice(colonIdx + 1).trim();
              }
              content.split(/[,|•·\t/]+/).forEach((s) => {
                const item = s.trim().replace(/^[-*•·]\s*/, "");
                if (item && item.length < 50 && !skills.includes(item)) skills.push(item);
              });
            }
          }
          return skills;
        }
        async function extractSkillsFromResume(resumeText) {
          if (!resumeText || !resumeText.trim()) {
            return { skills: [] };
          }
          const prompt = `Extract ALL technical and professional skills, programming languages, frameworks, libraries, databases, and tools from this resume.
Rules:
- Extract skills strictly and exclusively from the resume text below.
- Do NOT invent, assume, or add ANY skills that are not explicitly stated in the resume.
- Return ONLY a valid JSON array of strings, e.g. ["Python", "Java", "SQL", "React"].
- No other text, markdown fences, or commentary.

RESUME:
${resumeText}`;
          try {
            const text = await root.JobFill.LLM.fetchLLMCompletion({ userPrompt: prompt, maxOutputTokens: 2e3 });
            const cleaned = text.trim().replace(/^```json\s*|^```\s*|```$/g, "");
            const match = cleaned.match(/\[[\s\S]*\]/);
            if (match) {
              const parsed = JSON.parse(match[0]);
              if (Array.isArray(parsed) && parsed.length > 0) {
                return { skills: parsed.map((s) => String(s).trim()).filter(Boolean) };
              }
            }
          } catch (err) {
            console.warn("LLM skill extraction error, falling back to local extractor:", err);
          }
          return { skills: extractSkillsLocally(resumeText) };
        }
        async function parseResume(resumeText) {
          const prompt = `Extract structured skills, work experience, and education from this resume.
Return ONLY valid JSON in this exact shape:
{"skills":["skill1","skill2"],"experiences":[{"company":"","title":"","startDate":"","endDate":"","location":"","description":""}],"education":[{"institution":"","degree":"","field":"","startDate":"","endDate":"","gpa":""}]}
Rules:
- For "skills": Extract ONLY skills, programming languages, frameworks, libraries, databases, and tools explicitly written in the resume. Never add skills not present in the resume.
- Include every clearly identified work experience and education entry.
- Preserve dates and names exactly when possible.
- Use empty strings for details that are not present. Do not invent facts.
- Put internships, freelance work, and projects with an employer under experiences when they have clear dates or an organization.

RESUME:
${resumeText}`;
          let parsed = null;
          try {
            const text = await root.JobFill.LLM.fetchLLMCompletion({ userPrompt: prompt, maxOutputTokens: 2500 });
            const cleaned = text.trim().replace(/^```json\s*|^```\s*|```$/g, "");
            const match = cleaned.match(/\{[\s\S]*\}/);
            if (match) {
              parsed = JSON.parse(match[0]);
            }
          } catch (err) {
            console.warn("LLM resume parse error:", err);
          }
          const localSkills = extractSkillsLocally(resumeText);
          return {
            skills: parsed && Array.isArray(parsed.skills) && parsed.skills.length > 0 ? parsed.skills : localSkills,
            experiences: parsed && Array.isArray(parsed.experiences) ? parsed.experiences : [],
            education: parsed && Array.isArray(parsed.education) ? parsed.education : []
          };
        }
        root.JobFill.ResumeParser = {
          extractSkillsLocally,
          extractSkillsFromResume,
          parseResume
        };
      })();
      module.exports = globalThis.JobFill.ResumeParser;
    }
  });

  // src/background/form-engine/form-evaluator.js
  var require_form_evaluator = __commonJS({
    "src/background/form-engine/form-evaluator.js"(exports, module) {
      (function() {
        require_llm_client();
        require_utils();
        require_rules();
        const root = typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : self;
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
  * ANSWER FORMAT & BREVITY (HIGH PRIORITY \u2014 STRICTLY SHORT & FAST):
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
- CHOOSING FROM OPTIONS (CRITICAL \u2014 SELECT FROM ACTUAL OPTIONS PROVIDED):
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
- For custom dropdowns (tag: "custom-select"), copy the exact option text as it appears in the options array \u2014 this text will be used to locate and click the correct item in the DOM.
- For checkboxes, return true or false, inferring only from resume content or field semantics.
- For "years of experience" type questions, calculate from the dates in the work experience section honestly.
- If a field is a file upload (type="file") and it asks for a resume, CV, or curriculum vitae, set its value to "UPLOAD_RESUME" and confidence to "high".
- If a field is a short factual identifier that only the person can know and no personal detail matches, leave value "" and confidence "low".
- Respond with ONLY a JSON array, no prose, no markdown fences. Each item: {"id": string, "value": string | boolean, "confidence": "high" | "medium" | "low"}. Use "\\n" for line breaks inside bullet answers so the JSON stays valid. Include every field id you were given exactly once.`;
          const compactFields = fields.map((f) => {
            const item = {
              id: f.id,
              label: f.label || "",
              tag: f.tag || "input",
              type: f.type || "text"
            };
            if (f.options && Array.isArray(f.options) && f.options.length > 0) {
              item.options = f.options.map((o) => typeof o === "string" ? o : o.text || o.value).filter(Boolean).slice(0, 35);
            }
            return item;
          });
          const cleanResume = (resumeText || "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").slice(0, 5e3);
          const userContent = `RESUME:
${cleanResume}

PAGE: ${pageContext.title || ""}

FIELDS:
${JSON.stringify(compactFields)}`;
          const maxTokens = Math.min(Math.max(fields.length * 250, 600), 2500);
          const rawText = await root.JobFill.LLM.fetchLLMCompletion({ systemInstruction, userPrompt: userContent, maxOutputTokens: maxTokens });
          let cleaned = rawText.trim().replace(/^```json\s*|^```\s*|```$/g, "");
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
                jsonStr = jsonStr.replace(/,\s*([\]}])/g, "$1");
                try {
                  parsed = JSON.parse(jsonStr);
                } catch (e3) {
                  const lastComplete = jsonStr.lastIndexOf("},");
                  if (lastComplete > -1) {
                    try {
                      parsed = JSON.parse(jsonStr.slice(0, lastComplete + 1) + "]");
                    } catch (e4) {
                      console.warn("JobFill AI: JSON parse recovery failed:", e4);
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
            if (!field || typeof item.value !== "string") return item;
            const enriched = { ...item };
            if (field.tag === "custom-select" || field.tag === "combobox") {
              enriched._tag = field.tag;
              enriched._options = field.options || [];
            }
            const label = (field.label || "").toLowerCase();
            const val = enriched.value.trim();
            if (/\b(?:company|employer|organization|organisation|firm|workplace)\b/i.test(label)) {
              const company = val.toLowerCase();
              if (candidateName) {
                const parts = candidateName.split(/\s+/).filter((p) => p.length >= 2);
                const isCandidateName = company === candidateName || candidateName.includes(company) || company.includes(candidateName) || parts.some((p) => company.includes(p));
                if (isCandidateName) {
                  return { ...enriched, value: "", confidence: "low" };
                }
              }
            }
            if (/resume\s*(?:link|url|drive)|cv\s*(?:link|url|drive)|(?:google\s*)?drive\s*(?:link|url)?|gdrive/i.test(label)) {
              if (val && !resumeText.includes(val)) {
                return { ...enriched, value: "", confidence: "low" };
              }
            }
            if (/current\s*location|present\s*location|where\s*are\s*you\s*located\b/i.test(label)) {
              if (utils.isSkillsText ? utils.isSkillsText(val) : /\b(?:node\.?js|javascript|react|python|express|mongodb|sql|java|c\+\+|html|css|api)\b/i.test(val)) {
                return { ...enriched, value: "", confidence: "low" };
              }
            }
            if (/(?:work\s*)?experience\s*(?:in\s*years)?|years\s*of\s*experience/i.test(label)) {
              if (utils.isEducationText ? utils.isEducationText(val) : /university|institute|college|school|vit\b|b\.?tech|m\.?tech/i.test(val)) {
                return { ...enriched, value: "", confidence: "low" };
              }
            }
            const fieldType = (field.type || "").toLowerCase();
            if (fieldType === "tel" || /\b(?:phone|mobile|cell|contact\s*number|telephone)\b/i.test(label)) {
              if (/^https?:\/\//i.test(val) || /\.com\b|\/file\/d\//i.test(val)) {
                return { ...enriched, value: "", confidence: "low" };
              }
            }
            if (fieldType === "url" || /\b(?:url|link|linkedin|github|portfolio|website)\b/i.test(label)) {
              if (val && !/^https?:\/\/|^(?:www\.)?[a-zA-Z0-9_\-]+\.[a-zA-Z]{2,}/i.test(val)) {
                return { ...enriched, value: "", confidence: "low" };
              }
            }
            if (fieldType === "email" || /\b(?:email|e-mail)\b/i.test(label)) {
              if (val && (!val.includes("@") || /^https?:\/\//i.test(val))) {
                return { ...enriched, value: "", confidence: "low" };
              }
            }
            if (/\b(?:degree|qualification|highest\s*degree)\b/i.test(label) && !/\b(?:gpa|cgpa|grade|percentage|marks)\b/i.test(label)) {
              if (utils.isGpaText ? utils.isGpaText(val) : /\b(?:cgpa|gpa|marks|percentage)\b|%/i.test(val)) {
                return { ...enriched, value: "M.Tech", confidence: "high" };
              }
            }
            if (/\b(?:major|department|branch|field\s*of\s*study|speciali[sz]ation)\b/i.test(label)) {
              if (utils.isGpaText && utils.isGpaText(val)) {
                return { ...enriched, value: "Computer Science and Engineering", confidence: "high" };
              } else if (utils.cleanMajorText) {
                return { ...enriched, value: utils.cleanMajorText(val) };
              }
            }
            if (/\b(?:year|graduation\s*year|grad\s*year|passout\s*year|passing\s*year|start\s*year|from\s*year|to\s*year|end\s*year)\b/i.test(label)) {
              if (val === "1970" || val === "0" || /^19[0-6]\d$/.test(val)) {
                return { ...enriched, value: "2026", confidence: "high" };
              }
            }
            if (/\b(?:programming|coding|scripting|code\s*in)\b/i.test(label)) {
              if (utils.isSpokenLanguageText ? utils.isSpokenLanguageText(val) : /\b(?:english|hindi|kannada|telugu|tamil|marathi|french|spanish|german)\b/i.test(val)) {
                const extracted = utils.extractProgrammingLanguages ? utils.extractProgrammingLanguages("", resumeText) : "JavaScript, Python";
                const finalVal = /\bwhat\s*programming\s*language\b|\bpreferred\s*(?:programming\s*)?language\b|\bprimary\s*language\b/i.test(label) ? extracted.split(",")[0].trim() || "JavaScript" : extracted;
                return { ...enriched, value: finalVal, confidence: "high" };
              }
            }
            if (/\b(?:spoken\s*languages?|natural\s*languages?|languages?\s*(?:known|spoken|you\s*speak))\b/i.test(label)) {
              if (utils.isProgrammingLanguageText ? utils.isProgrammingLanguageText(val) : /\b(?:javascript|python|java|c\+\+|node\.?js)\b/i.test(val)) {
                return { ...enriched, value: "English, Kannada, Telugu, Hindi", confidence: "high" };
              }
            }
            return enriched;
          });
        }
        function findCandidateName(resumeText) {
          if (!resumeText) return "";
          const match = resumeText.match(/(?:name|full\s+name|candidate\s*name)\s*[:\-]\s*([^\n\r]+)/i);
          if (match) return match[1].trim().toLowerCase();
          const fnMatch = resumeText.match(/(?:pf-firstname|first\s*name)\s*[:\-]\s*([^\n\r]+)/i);
          const lnMatch = resumeText.match(/(?:pf-lastname|last\s*name)\s*[:\-]\s*([^\n\r]+)/i);
          if (fnMatch) {
            const full = [fnMatch[1].trim(), lnMatch ? lnMatch[1].trim() : ""].filter(Boolean).join(" ");
            return full.toLowerCase();
          }
          const firstLine = resumeText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)[0] || "";
          if (firstLine && firstLine.length < 50 && !/^(?:resume|curriculum|cv|summary|objective|contact|personal)/i.test(firstLine)) {
            return firstLine.toLowerCase();
          }
          return "";
        }
        root.JobFill.Evaluator = {
          getValues,
          callModel,
          sanitizeValues,
          findCandidateName
        };
      })();
      module.exports = globalThis.JobFill.Evaluator;
    }
  });

  // src/background/index.js
  var require_index = __commonJS({
    "src/background/index.js"(exports, module) {
      globalThis.JobFill = globalThis.JobFill || {};
      require_utils();
      require_rules();
      require_llm_client();
      require_resume_parser();
      require_form_evaluator();
      var precomputeCache = /* @__PURE__ */ new Map();
      var CACHE_TTL_MS = 15 * 60 * 1e3;
      function computeCacheKey(url, fields) {
        const fieldSignatures = (fields || []).map((f) => `${f.id || ""}:${f.label || ""}:${f.tag || ""}`).join("|");
        const cleanUrl = (url || "").split("#")[0].split("?")[0];
        return `${cleanUrl}::${fieldSignatures}`;
      }
      async function getValuesCached(params) {
        const { resumeText, fields = [], pageContext = {} } = params;
        if (!fields.length) return { values: [] };
        const cacheKey = computeCacheKey(pageContext.url, fields);
        const cached = precomputeCache.get(cacheKey);
        if (cached && cached.values && cached.values.length > 0 && Date.now() - cached.timestamp < CACHE_TTL_MS) {
          console.log(`\u26A1 JobFill AI: Cache hit for ${pageContext.url} (${cached.values.length} values)`);
          return { values: cached.values, fromCache: true };
        }
        const result = await self.JobFill.Evaluator.getValues({ resumeText, fields, pageContext });
        if (result && Array.isArray(result.values) && result.values.length > 0) {
          if (precomputeCache.size > 50) {
            const oldestKey = precomputeCache.keys().next().value;
            precomputeCache.delete(oldestKey);
          }
          precomputeCache.set(cacheKey, {
            timestamp: Date.now(),
            values: result.values
          });
        }
        return result;
      }
      chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.type === "JOBFILL_PRECOMPUTE") {
          getValuesCached(message).then((res) => sendResponse({ ...res, precomputed: true })).catch((err) => sendResponse({ error: err.message }));
          return true;
        }
        if (message.type === "JOBFILL_GET_VALUES") {
          getValuesCached(message).then(sendResponse).catch((err) => sendResponse({ error: err.message }));
          return true;
        }
        if (message.type === "JOBFILL_PARSE_RESUME") {
          self.JobFill.ResumeParser.parseResume(message.resumeText).then(sendResponse).catch((err) => sendResponse({ error: err.message }));
          return true;
        }
        if (message.type === "JOBFILL_EXTRACT_SKILLS") {
          self.JobFill.ResumeParser.extractSkillsFromResume(message.resumeText).then(sendResponse).catch((err) => sendResponse({ error: err.message }));
          return true;
        }
        if (message.type === "JOBFILL_CLEAR_CACHE") {
          precomputeCache.clear();
          sendResponse({ ok: true });
          return true;
        }
      });
      module.exports = { computeCacheKey, getValuesCached };
    }
  });
  require_index();
})();
