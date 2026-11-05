// JobFill AI — Shared Direct-Fill Rules & Field Definitions
(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : self);
  root.JobFill = root.JobFill || {};

  const PF_IDS = [
    'pf-firstname', 'pf-lastname', 'pf-email', 'pf-phone', 'pf-address', 'pf-languages',
    'pf-university', 'pf-degree', 'pf-major', 'pf-gpa', 'pf-gradyear',
    'pf-linkedin', 'pf-github', 'pf-portfolio', 'pf-resumelink', 'pf-skills',
    'pf-experience', 'pf-current-location', 'pf-comfortable-location', 'pf-stipend', 'pf-ctc', 'pf-in-person',
    'pf-authwork', 'pf-visa', 'pf-gender', 'pf-ethnicity', 'pf-veteran', 'pf-disability'
  ];

  const PF_LABELS = {
    'pf-firstname': 'First Name',
    'pf-lastname': 'Last Name',
    'pf-email': 'Email',
    'pf-phone': 'Phone Number',
    'pf-address': 'Address',
    'pf-languages': 'Languages',
    'pf-university': 'University',
    'pf-degree': 'Degree',
    'pf-major': 'Major',
    'pf-gpa': 'GPA',
    'pf-gradyear': 'Graduation Year',
    'pf-linkedin': 'LinkedIn',
    'pf-github': 'GitHub',
    'pf-portfolio': 'Portfolio',
    'pf-resumelink': 'Resume Drive Link',
    'pf-skills': 'Skills',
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
    { patterns: [/\bphone\b/i, /\bmobile\b/i, /\bcell\b/i, /\bcontact\s*number\b/i, /\btelephone\b/i], pfId: 'pf-phone' },
    { patterns: [/\baddress\b/i, /\bstreet\b/i], pfId: 'pf-address' },
    { patterns: [/\bcity\b/i, /\btown\b/i], pfId: '__city' },
    { patterns: [/\bstate\b/i, /\bprovince\b/i, /\bregion\b/i], pfId: '__state' },
    { patterns: [/\bpostal\b/i, /\bzip\b/i, /\bpin\s*code\b/i, /\bpincode\b/i], pfId: '__pincode' },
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
    { patterns: [/\buniversity\b/i, /\bcollege\b/i, /\bschool\s*(?:name)?\b/i, /\binstitut/i], pfId: 'pf-university' },
    { patterns: [/\bdegree\b/i, /\bqualification\b/i, /\bhighest\s*degree\b/i, /\bacademics?\s*degree\b/i], pfId: 'pf-degree' },
    { patterns: [/\bmajor\b/i, /\bfield\s*of\s*study\b/i, /\bspeciali[sz]ation\b/i, /\bbranch\b/i, /\bdepartment\b/i, /\bstream\b/i, /\bcourse\b/i], pfId: 'pf-major' },
    { patterns: [/\bgpa\b/i, /\bcgpa\b/i, /\bgrade\b/i, /\bpercentage\b/i, /\bmarks\b/i], pfId: 'pf-gpa' },
    { patterns: [/\bgraduation\s*year\b/i, /\byear\s*of\s*graduation\b/i, /\bgrad\s*year\b/i, /\bpassing\s*year\b/i, /\byear\s*of\s*passing\b/i, /\bpassout\s*year\b/i, /\bend\s*year\b/i, /\bto\s*year\b/i, /\bcompletion\s*year\b/i], pfId: 'pf-gradyear' },
    { patterns: [/\bstart\s*year\b/i, /\bfrom\s*year\b/i, /\bbeginning\s*year\b/i, /\badmission\s*year\b/i, /\bjoining\s*year\b/i], pfId: '__start_year' },
    { patterns: [/\bstart\s*month\b/i, /\bfrom\s*month\b/i, /\bbeginning\s*month\b/i, /\bjoining\s*month\b/i], pfId: '__start_month' },
    { patterns: [/\b(?:grad(?:uation)?|end|to|completion|passing|passout)\s*month\b/i], pfId: '__grad_month' },
    { patterns: [/\blinkedin\b/i], pfId: 'pf-linkedin' },
    { patterns: [/\bgithub\b/i], pfId: 'pf-github' },
    { patterns: [/\bportfolio\b/i, /\bpersonal\s*website\b/i, /\bpersonal\s*site\b/i], pfId: 'pf-portfolio' },
    { patterns: [
        /\b(google\s*)?drive\s*(link|url)?\b/i,
        /\bgdrive\b/i,
        /\bresume\s*(link|url|drive|file\s*link)\b/i,
        /\bcv\s*(link|url|drive)\b/i,
        /\blink\s*(to|of)?\s*(your\s*)?(resume|cv)\b/i,
        /\b(resume|cv)\s*(link|url|drive)\b/i,
        /\bportfolio\s*\/\s*resume\s*link\b/i,
        /\battach\s*(your\s*)?resume\s*(via\s*)?(drive|link)?\b/i,
        /\bcloud\s*resume\b/i
      ],
      pfId: 'pf-resumelink'
    },
    { patterns: [
        /\b(total\s*)?(work\s*)?experience\s*(in\s*years)?\b/i,
        /\byears\s*of\s*experience\b/i,
        /\btotal\s*experience\b/i,
        /\boverall\s*experience\b/i,
        /\bexperience\s*level\b/i
      ],
      pfId: '__experience'
    },
    { patterns: [/\bcurrent\s*location\b/i, /\bpresent\s*location\b/i, /\bwhere\s*are\s*you\s*located\b/i], pfId: 'pf-current-location' },
    { patterns: [/\bcomfortable.*location\b/i, /\bwilling.*relocat/i, /\brelocat/i, /\bpreferred\s*location\b/i], pfId: 'pf-comfortable-location' },
    { patterns: [/\bstipend\b/i, /\bexpected\s*stipend\b/i], pfId: 'pf-stipend' },
    { patterns: [/\bcurrent\s*ctc\b/i, /\bcurrent\s*salary\b/i, /\bcurrent\s*compensation\b/i], pfId: 'pf-ctc' },
    { patterns: [/\bexpected\s*ctc\b/i, /\bexpected\s*salary\b/i, /\bsalary\s*expectation\b/i, /\bcompensation\s*expectation\b/i], pfId: 'pf-ctc' },
    { patterns: [/\bctc\b/i, /\bsalary\b/i, /\bcompensation\b/i], pfId: 'pf-ctc' },
    { patterns: [/\bin[\-\s]?person\s*interview\b/i, /\bavailable.*interview\b/i, /\bface\s*to\s*face\b/i], pfId: 'pf-in-person' },
    { patterns: [/\bnotice\s*period\b/i, /\bhow\s*soon.*join\b/i, /\bearliest\s*start\b/i, /\bavailability\b/i], pfId: '__notice_period' },
    { patterns: [/\bauthori[sz]ed?\s*(to)?\s*work\b/i, /\bwork\s*authori[sz]ation\b/i, /\blegally.*work\b/i, /\beligib.*work\b/i], pfId: 'pf-authwork' },
    { patterns: [/\bvisa\s*sponsor/i, /\bsponsorship\b/i], pfId: 'pf-visa' },
    { patterns: [/\bgender\b/i, /\bsex\b/i], pfId: 'pf-gender' },
    { patterns: [/\bethnicity\b/i, /\brace\b/i], pfId: 'pf-ethnicity' },
    { patterns: [/\bveteran\b/i, /\bmilitary\b/i], pfId: 'pf-veteran' },
    { patterns: [/\bdisabilit/i, /\bhandicap\b/i], pfId: 'pf-disability' },
    { patterns: [/\bcurrent\s*job\s*title\b/i, /\bcurrent\s*title\b/i, /\bcurrent\s*role\b/i, /\bcurrent\s*designation\b/i, /\bdesignation\b/i], pfId: '__current_title' },
    { patterns: [/\bskills\b/i, /\bkey\s*skills\b/i, /\btechnical\s*skills\b/i], pfId: 'pf-skills' }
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

