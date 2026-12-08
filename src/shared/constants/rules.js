// JobFill AI — Shared Direct-Fill Rules & Field Definitions
(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : self);
  root.JobFill = root.JobFill || {};

  const PF_IDS = [
    'pf-firstname', 'pf-lastname', 'pf-email', 'pf-phone', 'pf-whatsapp', 'pf-address', 'pf-nationality', 'pf-languages',
    'pf-university', 'pf-degree', 'pf-major', 'pf-gpa', 'pf-gradyear',
    'pf-10th-marks', 'pf-10th-year', 'pf-10th-board',
    'pf-12th-marks', 'pf-12th-year', 'pf-12th-board',
    'pf-backlogs', 'pf-notice-period', 'pf-work-mode', 'pf-shifts',
    'pf-linkedin', 'pf-github', 'pf-portfolio', 'pf-resumelink', 'pf-skills',
    'pf-project', 'pf-about-self', 'pf-why-hire',
    'pf-experience', 'pf-current-location', 'pf-comfortable-location', 'pf-stipend', 'pf-ctc', 'pf-in-person',
    'pf-authwork', 'pf-visa', 'pf-gender', 'pf-ethnicity', 'pf-veteran', 'pf-disability'
  ];

  const PF_LABELS = {
    'pf-firstname': 'First Name',
    'pf-lastname': 'Last Name',
    'pf-email': 'Email',
    'pf-phone': 'Phone Number',
    'pf-whatsapp': 'WhatsApp Number',
    'pf-address': 'Address',
    'pf-nationality': 'Nationality',
    'pf-languages': 'Languages',
    'pf-university': 'University',
    'pf-degree': 'Degree',
    'pf-major': 'Major',
    'pf-gpa': 'GPA / College CGPA',
    'pf-gradyear': 'Graduation Year',
    'pf-10th-marks': '10th Percentage / CGPA',
    'pf-10th-year': '10th Passing Year',
    'pf-10th-board': '10th Board',
    'pf-12th-marks': '12th / Diploma Percentage / CGPA',
    'pf-12th-year': '12th Passing Year',
    'pf-12th-board': '12th Board',
    'pf-backlogs': 'Active Backlogs',
    'pf-notice-period': 'Notice Period / Immediate Joiner',
    'pf-work-mode': 'Preferred Work Mode',
    'pf-shifts': 'Shift Flexibility',
    'pf-linkedin': 'LinkedIn',
    'pf-github': 'GitHub',
    'pf-portfolio': 'Portfolio',
    'pf-resumelink': 'Resume Drive Link',
    'pf-skills': 'Skills',
    'pf-project': 'Project / Product Built',
    'pf-about-self': 'Tell Us About Yourself',
    'pf-why-hire': 'Why Should We Hire You',
    'pf-experience': 'Total Work Experience',
    'pf-current-location': 'Current Location',
    'pf-comfortable-location': 'Comfortable with Location',
    'pf-stipend': 'Current Stipend',
    'pf-ctc': 'Current CTC',
    'pf-in-person': 'Available for In-Person Interview',
    'pf-authwork': 'Authorized to work',
    'pf-visa': 'Require Visa Sponsorship',
    'pf-gender': 'Gender',
    'pf-ethnicity': 'Ethnicity',
    'pf-veteran': 'Veteran Status',
    'pf-disability': 'Disability'
  };

  const DIRECT_FILL_RULES = [
    { patterns: [/\bfirst\s*name\b/i, /\bgiven\s*name\b/i, /\bforename\b/i], pfId: 'pf-firstname' },
    { patterns: [/\blast\s*name\b/i, /\bsurname\b/i, /\bfamily\s*name\b/i], pfId: 'pf-lastname' },
    { patterns: [/\bfull\s*name\b/i, /\byour\s*name\b/i, /\bcandidate\s*name\b/i, /\bapplicant\s*name\b/i, /\blegal\s*name\b/i], pfId: '__fullname' },
    {
      // Safe name fallback: ONLY if label doesn't contain company, employer, school, project, etc.
      patterns: [
        /^(?!.*(?:company|employer|organization|organisation|firm|workplace|institution|school|college|university|project|file|user|reference|manager|emergency|father|mother|friend)).*\bname\b/i
      ],
      pfId: '__fullname',
      priority: 'low'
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
      pfId: '__current_company'
    },
    { patterns: [/\be[\-\s]?mail\b/i, /\bemail\s*address\b/i], pfId: 'pf-email' },
    { patterns: [/\bwhatsapp\s*(?:number|phone|mobile|contact)?\b/i, /\b(?:alternate|secondary|alternative|parent(?:'s)?)\s*(?:phone|mobile|number|contact)\b/i], pfId: 'pf-phone' },
    { patterns: [/\bphone\b/i, /\bmobile\b/i, /\bcell\b/i, /\bcontact\s*number\b/i, /\btelephone\b/i], pfId: 'pf-phone' },
    { patterns: [/\baddress\b/i, /\bstreet\b/i], pfId: 'pf-address' },
    { patterns: [/\bcity\b/i, /\btown\b/i], pfId: '__city' },
    { patterns: [/\bstate\b/i, /\bprovince\b/i, /\bregion\b/i], pfId: '__state' },
    { patterns: [/\bpostal\b/i, /\bzip\b/i, /\bpin\s*code\b/i, /\bpincode\b/i], pfId: '__pincode' },
    { patterns: [/\bnationality\b/i, /\bcitizenship\b/i], pfId: '__nationality' },
    { patterns: [/^(?!.*\bcode\b).*\bcountry\b/i], pfId: '__country' },
    {
      patterns: [
        /\bspoken\s*languages?\b/i,
        /\bnatural\s*languages?\b/i,
        /\blanguages?\s*(?:known|spoken|you\s*speak)\b/i,
        /\bmother\s*tongue\b/i,
        /\bnative\s*language\b/i,
        /^(?!.*\b(?:programming|code|coding|scripting|tech(?:nical)?|computer|software|query|markup)\b).*\blanguages?\b/i
      ],
      pfId: 'pf-languages'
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
      pfId: '__programming_languages'
    },
    {
      patterns: [
        /^(?!.*\b(?:gpa|cgpa|grade|percentage|marks|year|start|end|grad)\b).*\b(?:university|college|school\s*(?:name)?|institut)/i
      ],
      pfId: 'pf-university'
    },
    {
      patterns: [
        /^(?!.*\b(?:gpa|cgpa|grade|percentage|marks|year|start|end|grad)\b).*\b(?:degree|qualification|highest\s*degree|academics?\s*degree)\b/i
      ],
      pfId: 'pf-degree'
    },
    {
      patterns: [
        /^(?!.*\b(?:gpa|cgpa|grade|percentage|marks|year|start|end|grad)\b).*\b(?:major|field\s*of\s*study|speciali[sz]ation|branch|department|stream|course)\b/i
      ],
      pfId: 'pf-major'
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
      pfId: '__10th_marks'
    },
    {
      patterns: [
        /\b10th\s*(?:passing\s*year|year|passout\s*year|completion\s*year)\b/i,
        /\bssc\s*(?:passing\s*year|year|passout\s*year)\b/i,
        /\bclass\s*x(?:th)?\s*(?:passing\s*year|year|passout\s*year)\b/i,
        /\bmatriculation\s*year\b/i
      ],
      pfId: '__10th_year'
    },
    {
      patterns: [
        /\b10th\s*(?:board|school|institution)\b/i,
        /\bssc\s*board\b/i,
        /\bclass\s*x(?:th)?\s*board\b/i,
        /\bmatriculation\s*board\b/i
      ],
      pfId: '__10th_board'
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
      pfId: '__12th_marks'
    },
    {
      patterns: [
        /\b12th\s*(?:passing\s*year|year|passout\s*year|completion\s*year)\b/i,
        /\bhsc\s*(?:passing\s*year|year|passout\s*year)\b/i,
        /\bclass\s*xii(?:th)?\s*(?:passing\s*year|year|passout\s*year)\b/i,
        /\bintermediate\s*(?:passing\s*year|year|passout\s*year)\b/i,
        /\bdiploma\s*(?:passing\s*year|year|passout\s*year)\b/i
      ],
      pfId: '__12th_year'
    },
    {
      patterns: [
        /\b12th\s*(?:board|school|college|institution)\b/i,
        /\bhsc\s*board\b/i,
        /\bclass\s*xii(?:th)?\s*board\b/i,
        /\bintermediate\s*board\b/i,
        /\bdiploma\s*board\b/i
      ],
      pfId: '__12th_board'
    },
    { patterns: [/\bgpa\b/i, /\bcgpa\b/i, /\bgrade\b/i, /\bpercentage\b/i, /\bmarks\b/i], pfId: 'pf-gpa' },
    { patterns: [/\bgraduation\s*year\b/i, /\byear\s*of\s*graduation\b/i, /\bgrad\s*year\b/i, /\bpassing\s*year\b/i, /\byear\s*of\s*passing\b/i, /\bpassout\s*year\b/i, /\bend\s*year\b/i, /\bto\s*year\b/i, /\bcompletion\s*year\b/i], pfId: 'pf-gradyear' },
    { patterns: [/\bstart\s*year\b/i, /\bfrom\s*year\b/i, /\bbeginning\s*year\b/i, /\badmission\s*year\b/i, /\bjoining\s*year\b/i], pfId: '__start_year' },
    { patterns: [/\bstart\s*month\b/i, /\bfrom\s*month\b/i, /\bbeginning\s*month\b/i, /\bjoining\s*month\b/i], pfId: '__start_month' },
    { patterns: [/\b(?:grad(?:uation)?|end|to|completion|passing|passout)\s*month\b/i], pfId: '__grad_month' },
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
      pfId: '__backlogs'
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
      pfId: '__immediate_joiner'
    },
    // Fresher / Experience Status
    {
      patterns: [
        /\bare\s*you\s*(?:a\s*)?fresher\b/i,
        /\bfresher\s*(?:or\s*experienced|\/experienced)?\b/i,
        /\bstatus\s*(?:fresher\s*or\s*experienced)?\b/i
      ],
      pfId: '__fresher'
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
      pfId: '__work_mode'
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
      pfId: '__shift_flexibility'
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
      pfId: '__negative_disclosure'
    },
    // Source of application
    {
      patterns: [
        /\bhow\s*did\s*you\s*hear\s*about\s*(?:us|this\s*role|this\s*opening|this\s*job|opportunity|vacancy)\b/i,
        /\bsource\s*of\s*(?:application|job|opening)\b/i,
        /\bwhere\s*did\s*you\s*(?:find|see)\s*this\s*job\b/i
      ],
      pfId: '__source'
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
      pfId: '__about_self'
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
      pfId: '__why_hire'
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
      pfId: '__cover_letter'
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
      pfId: '__application_source'
    },
    // Previously Applied / Worked with us before
    {
      patterns: [
        /\bhave\s*you\s*(?:previously\s*)?applied\s*(?:to\s*us|before|with\s*us|at\s*amber)?\b/i,
        /\bpreviously\s*applied\b/i,
        /\bworked\s*(?:with|at|for)\s*(?:us|this\s*company|amber)\s*before\b/i,
        /\bformer\s*employee\b/i
      ],
      pfId: '__applied_before'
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
      pfId: '__start_date'
    },
    // Education gap / Career break
    {
      patterns: [
        /\b(?:any\s*)?(?:education|academic|career|employment)?\s*gaps?\b/i,
        /\bbreak\s*in\s*(?:studies|education|career)\b/i
      ],
      pfId: '__education_gap'
    },
    // Service Bond / Employment Agreement
    {
      patterns: [
        /\b(?:service\s*)?bond\b/i,
        /\bemployment\s*agreement\b/i,
        /\bactive\s*contractual\s*obligations?\b/i
      ],
      pfId: '__service_bond'
    },
    // Strengths & Weaknesses
    {
      patterns: [/\b(?:key\s*)?strengths?\b/i, /\bgreatest\s*strength\b/i],
      pfId: '__strengths'
    },
    {
      patterns: [/\bweakness(?:es)?\b/i, /\bareas?\s*for\s*improvement\b/i],
      pfId: '__weaknesses'
    },
    // Father's & Mother's Name
    {
      patterns: [/\bfather(?:'s)?\s*name\b/i],
      pfId: '__father_name'
    },
    {
      patterns: [/\bmother(?:'s)?\s*name\b/i],
      pfId: '__mother_name'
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
      pfId: 'pf-in-person'
    },
    // AI Code / AI Tool Experience / Debugging instances
    {
      patterns: [
        /\b(?:ai[\-\s]?generated\s*code|ai\s*code|copilot|chatgpt|llm\s*code)\b.*\b(?:incorrect|wrong|bug|error|hallucinat|break)/i,
        /\binstance\s*where\s*ai.*(?:incorrect|wrong|failed|bug)\b/i,
        /\bhow\s*(?:did|do)\s*you\s*(?:identify|catch|debug|fix)\s*(?:it|ai\s*code)\b/i
      ],
      pfId: '__ai_code_instance'
    },
    { patterns: [/\blinkedin\b/i], pfId: 'pf-linkedin' },
    { patterns: [/\bgithub\b/i], pfId: 'pf-github' },
    { patterns: [/\bportfolio\b/i, /\bpersonal\s*website\b/i, /\bpersonal\s*site\b/i], pfId: 'pf-portfolio' },
    { patterns: [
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
      pfId: 'pf-resumelink'
    },
    // ── Technical Multiple-Choice Assessment Questions ──
    {
      patterns: [
        /\b(?:which\s*)?backend\s*technologies\b/i,
        /\bbackend\s*(?:technolog|framework|stack)\s*(?:have\s*you\s*worked|do\s*you\s*use)\b/i,
        /\bprimary\s*backend\b/i
      ],
      pfId: '__backend_technologies'
    },
    {
      patterns: [
        /\brest\s*apis?\b.*\b(?:experience|rate|design|develop)/i,
        /\b(?:experience|rate)\b.*\brest\s*apis?\b/i,
        /\bdeveloping\s*rest\s*apis?\b/i
      ],
      pfId: '__rest_api_experience'
    },
    {
      patterns: [
        /\b(?:experience\s*with\s*)?sql\b.*\brelational\s*database/i,
        /\bproficiency\s*in\s*(?:python\s*(?:and|&)\s*)?sql\b/i,
        /\bsql\s*(?:and|&)\s*relational\s*databases?\b/i,
        /\bhow\s*strong\s*is\s*your\s*experience\s*with\s*sql\b/i
      ],
      pfId: '__sql_database_experience'
    },
    {
      patterns: [
        /\bworked\s*with\s*redis\b/i,
        /\bredis\s*(?:or\s*any\s*other)?\s*caching\b/i,
        /\bcaching\s*technolog(?:y|ies)\b/i,
        /\bexperience\s*(?:with|in)\s*redis\b/i
      ],
      pfId: '__redis_caching_experience'
    },
    {
      patterns: [
        /\bproduction\s*debugging\b/i,
        /\bdebugging\s*(?:and|&)\s*performance\s*optimization\b/i,
        /\bperformance\s*optimization\s*(?:and|&)\s*debugging\b/i,
        /\bworked\s*on\s*production\s*debugging\b/i
      ],
      pfId: '__production_debugging'
    },
    {
      patterns: [
        /\bexperience\s*(?:do\s*you\s*have\s*)?in\s*data\s*engineering\b/i,
        /\byears\s*of\s*experience\s*in\s*data\s*engineering\b/i,
        /\bdata\s*engineering\s*experience\b/i
      ],
      pfId: '__data_engineering_experience'
    },
    {
      patterns: [
        /\b(?:total\s*(?:hands[- ]?on\s*)?)?frontend\s*experience\b/i,
        /\bexperience\s*(?:in|with)?\s*frontend\b/i,
        /\bfrontend\s*(?:development\s*)?experience\b/i
      ],
      pfId: '__frontend_experience'
    },
    { patterns: [
        /\b(total\s*)?work\s*experience\s*(in\s*years)?\b/i,
        /\byears\s*of\s*(?:work\s*)?experience\b/i,
        /\btotal\s*experience\b/i,
        /\boverall\s*experience\b/i,
        /\bexperience\s*level\b/i,
        /^(?!.*(?:rest|api|sql|database|redis|cache|caching|backend|frontend|data\s*engineering)).*\bexperience\s*(in\s*years)?\b/i
      ],
      pfId: '__experience'
    },
    { patterns: [/\bcurrent\s*location\b/i, /\bpresent\s*location\b/i, /\bwhere\s*are\s*you\s*located\b/i], pfId: 'pf-current-location' },
    { patterns: [/\bcomfortable.*location\b/i, /\bwilling.*relocat/i, /\brelocat/i, /\bpreferred\s*location\b/i], pfId: 'pf-comfortable-location' },
    { patterns: [/\bstipend\b/i, /\bexpected\s*stipend\b/i], pfId: 'pf-stipend' },
    { patterns: [/\bcurrent\s*ctc\b/i, /\bcurrent\s*salary\b/i, /\bcurrent\s*compensation\b/i], pfId: 'pf-ctc' },
    { patterns: [/\bexpected\s*ctc\b/i, /\bexpected\s*salary\b/i, /\bsalary\s*expectation\b/i, /\bcompensation\s*expectation\b/i], pfId: 'pf-ctc' },
    { patterns: [/\bctc\b/i, /\bsalary\b/i, /\bcompensation\b/i], pfId: 'pf-ctc' },
    { patterns: [/\bnotice\s*period\b/i, /\bhow\s*soon.*join\b/i, /\bearliest\s*start\b/i, /\bavailability\b/i], pfId: '__notice_period' },
    { patterns: [/\bauthori[sz]ed?\s*(to)?\s*work\b/i, /\bwork\s*authori[sz]ation\b/i, /\blegally.*work\b/i, /\beligib.*work\b/i], pfId: 'pf-authwork' },
    { patterns: [/\bvisa\s*sponsor/i, /\bsponsorship\b/i], pfId: 'pf-visa' },
    { patterns: [/\bgender\b/i, /\bsex\b/i], pfId: 'pf-gender' },
    { patterns: [/\bethnicity\b/i, /\brace\b/i], pfId: 'pf-ethnicity' },
    { patterns: [/\bveteran\b/i, /\bmilitary\b/i], pfId: 'pf-veteran' },
    { patterns: [/\bdisabilit/i, /\bhandicap\b/i], pfId: 'pf-disability' },
    { patterns: [/\bcurrent\s*job\s*title\b/i, /\bcurrent\s*title\b/i, /\bcurrent\s*role\b/i, /\bcurrent\s*designation\b/i, /\bdesignation\b/i], pfId: '__current_title' },
    { patterns: [/\bskills\b/i, /\bkey\s*skills\b/i, /\btechnical\s*skills\b/i], pfId: 'pf-skills' },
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
      pfId: '__project'
    },
    {
      patterns: [
        /\b(?:project|live|demo|deployed)\s*(?:link|url|website|demo|site)\b/i,
        /\b(?:link|url)\s*(?:to|of)?\s*(?:your\s*)?(?:project|product|demo)\b/i,
        /\bgithub\s*\/\s*(?:live|demo|project)\s*link\b/i,
        /\bproject\s*github\s*(?:link|url)?\b/i
      ],
      pfId: '__project_link'
    }
  ];

  const NEEDS_AI_PATTERNS = [
    /\bwhy\b/i, /\bdescribe\b/i, /\bexplain\b/i, /\bsummar/i, /\bcover\s*letter\b/i,
    /\bmotivation\b/i, /\binterest\b/i, /\bachieve/i, /\baccomplish/i,
    /\bstrength/i, /\bweakness/i, /\bchalleng/i, /\bresponsibilit/i,
    /\bgoal/i, /\baspiration/i, /\bcontribut/i, /\bimpact\b/i,
    /\bwhat\s*(do|did|have|makes)/i, /\bhow\s*(do|did|would|have)/i,
    /\bfit\b.*\b(role|position|team)\b/i, /\b(role|position|team)\b.*\bfit\b/i,
    /\bexpect/i, /\blearning/i, /\bgrow/i, /\btell\s*(us|me)\s*(about)?\b/i,
    /\bintroduc/i, /\babout\s*(your)?self\b/i
  ];

  root.JobFill.Rules = {
    PF_IDS,
    PF_LABELS,
    DIRECT_FILL_RULES,
    NEEDS_AI_PATTERNS
  };
})();

module.exports = globalThis.JobFill.Rules;

