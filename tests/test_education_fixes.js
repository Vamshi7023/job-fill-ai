// Comprehensive Unit Tests for Education Details & Duration fixes
const assert = require('assert');
const path = require('path');

// Mock browser global environment
global.window = global;
global.document = {
  title: 'Job Portal - Educational Details',
  createElement: () => ({ style: {}, appendChild: () => {} }),
  documentElement: { appendChild: () => {} },
  body: {},
  querySelectorAll: () => []
};
global.location = { href: 'https://foundit.in/apply' };
global.CSS = { escape: (s) => s };

// Load modules in order (paths relative to project root, one level up from /tests)
const projectRoot = path.join(__dirname, '..');
require(path.join(projectRoot, 'src/shared/utils/utils.js'));
require(path.join(projectRoot, 'src/shared/constants/rules.js'));
require(path.join(projectRoot, 'src/content/filler/direct-filler.js'));
require(path.join(projectRoot, 'src/content/filler/dom-filler.js'));
require(path.join(projectRoot, 'src/content/detection/label-detector.js'));
require(path.join(projectRoot, 'src/background/form-engine/form-evaluator.js'));

const utils = global.JobFill.Utils;
const rules = global.JobFill.Rules;
const directFiller = global.JobFill.DirectFiller;
const domFiller = global.JobFill.DOMFiller;
const evaluator = global.JobFill.Evaluator;

console.log('Testing Education Fixes & Semantic Type Guards...\n');

// 1. Test utils.isGpaText
console.log('1. Testing utils.isGpaText...');
assert.strictEqual(utils.isGpaText('8.70 CGPA'), true);
assert.strictEqual(utils.isGpaText('8.70'), true);
assert.strictEqual(utils.isGpaText('3.9 GPA'), true);
assert.strictEqual(utils.isGpaText('85%'), true);
assert.strictEqual(utils.isGpaText('M.Tech'), false);
assert.strictEqual(utils.isGpaText('Computer Science Engineering'), false);
console.log('  ✓ utils.isGpaText passed');

// 2. Test utils.cleanMajorText
console.log('2. Testing utils.cleanMajorText...');
assert.strictEqual(utils.cleanMajorText('M.Tech Integrated CSE (Core)'), 'CSE (Core)');
assert.strictEqual(utils.cleanMajorText('B.Tech in Computer Science'), 'Computer Science');
assert.strictEqual(utils.cleanMajorText('Computer Science Engineering'), 'Computer Science Engineering');
assert.strictEqual(utils.cleanMajorText('8.70 CGPA'), 'Computer Science and Engineering');
console.log('  ✓ utils.cleanMajorText passed');

// 3. Test DirectFiller Degree Guard
console.log('3. Testing DirectFiller Degree Guard (rejecting GPA in degree field)...');
const samplePersonalDetails = {
  'pf-degree': '8.70 CGPA', // corrupted or mistyped as GPA
  'pf-major': 'M.Tech Integrated CSE (Core)',
  'pf-university': 'Vellore Institute of Technology',
  'pf-gpa': '8.70',
  'pf-gradyear': '2026'
};
const sampleStructuredProfile = {
  education: [{
    school: 'Vellore Institute of Technology',
    degree: 'M.Tech',
    major: 'Computer Science Engineering',
    graduationYear: '2026',
    gpa: '8.70'
  }]
};

// Test field Degree
const degreeField = { id: 'f-degree', tag: 'input', type: 'text', label: 'Degree' };
const degreeRes = directFiller.tryDirectFill(degreeField, samplePersonalDetails, sampleStructuredProfile);
assert.ok(degreeRes);
assert.strictEqual(degreeRes.value, 'M.Tech', 'Degree field must be M.Tech, never GPA!');
console.log('  ✓ Degree Guard passed (M.Tech instead of 8.70 CGPA)');

// Test field Major
console.log('4. Testing DirectFiller Major Guard (stripping degree prefix)...');
const majorField = { id: 'f-major', tag: 'input', type: 'text', label: 'Major / Department' };
const majorRes = directFiller.tryDirectFill(majorField, samplePersonalDetails, sampleStructuredProfile);
assert.ok(majorRes);
assert.strictEqual(majorRes.value, 'CSE (Core)', 'Major field must not contain M.Tech Integrated prefix!');
console.log('  ✓ Major Guard passed (CSE (Core))');

// 5. Test Start Year & Graduation Year direct fill
console.log('5. Testing Duration Year & Month direct fill...');
const startYearField = { id: 'f-startyear', tag: 'input', type: 'text', label: 'Start Year' };
const startYearRes = directFiller.tryDirectFill(startYearField, samplePersonalDetails, sampleStructuredProfile);
assert.ok(startYearRes);
assert.strictEqual(startYearRes.value, '2021');

const gradYearField = { id: 'f-gradyear', tag: 'input', type: 'text', label: 'Graduation Year' };
const gradYearRes = directFiller.tryDirectFill(gradYearField, samplePersonalDetails, sampleStructuredProfile);
assert.ok(gradYearRes);
assert.strictEqual(gradYearRes.value, '2026');
console.log('  ✓ Duration Start & Grad Year direct fill passed (2021 & 2026)');

// 6. Test form-evaluator sanitizeValues
console.log('6. Testing form-evaluator sanitizeValues...');
const mockFields = [
  { id: 'f1', label: 'Degree' },
  { id: 'f2', label: 'Major / Department' },
  { id: 'f3', label: 'Duration Year' },
  { id: 'f4', label: 'Current Location' }
];
const mockAiOutputs = [
  { id: 'f1', value: '8.70 CGPA', confidence: 'medium' },
  { id: 'f2', value: 'M.Tech Integrated CSE (Core)', confidence: 'high' },
  { id: 'f3', value: '1970', confidence: 'low' },
  { id: 'f4', value: 'Node.js, Express.js, MongoDB', confidence: 'high' }
];

const sanitized = evaluator.sanitizeValues(mockAiOutputs, mockFields, 'TK Vamshi Krishna\nM.Tech Computer Science\nCGPA: 8.70');
assert.strictEqual(sanitized[0].value, 'M.Tech', 'Sanitizer must replace 8.70 CGPA with M.Tech in Degree field');
assert.strictEqual(sanitized[1].value, 'CSE (Core)', 'Sanitizer must clean major prefix');
assert.strictEqual(sanitized[2].value, '2026', 'Sanitizer must replace 1970 with 2026');
assert.strictEqual(sanitized[3].value, '', 'Sanitizer must reject skills in location field');
console.log('  ✓ form-evaluator sanitizeValues passed all tests');

// 7. Test dom-filler SELECT matching safety (never select 1970 on empty or invalid)
console.log('7. Testing DOM select matching safety...');
// Mock a select element with 1970 as first non-empty option
class MockSelect {
  constructor(options) {
    this.tagName = 'SELECT';
    this.name = 'gradYear';
    this.id = 'gradYear';
    this.options = options.map((opt) => ({
      value: opt.value,
      textContent: opt.text
    }));
    this.value = '';
    this.attributes = { 'data-jobfill-id': 'jf-test-select' };
  }
  getAttribute(name) { return this.attributes[name]; }
  dispatchEvent() {}
}

const yearSelect = new MockSelect([
  { value: '', text: 'Year' },
  { value: '1970', text: '1970' },
  { value: '1971', text: '1971' },
  { value: '2025', text: '2025' },
  { value: '2026', text: '2026' }
]);

global.document.querySelector = (sel) => {
  if (sel.includes('jf-test-select')) return yearSelect;
  return null;
};

// Applying empty string value must NOT select 1970!
domFiller.applyValues([{ id: 'jf-test-select', value: '', label: 'Graduation Year' }], null);
assert.strictEqual(yearSelect.value, '', 'Empty value must NEVER select 1970 in SELECT dropdown!');

// Applying 1970 must be overridden to 2026 for year field
domFiller.applyValues([{ id: 'jf-test-select', value: '1970', label: 'Graduation Year' }], null);
assert.strictEqual(yearSelect.value, '2026', 'Year field must select 2026 instead of 1970!');

// Applying 2026 must match 2026
domFiller.applyValues([{ id: 'jf-test-select', value: '2026', label: 'Graduation Year' }], null);
assert.strictEqual(yearSelect.value, '2026');
console.log('  ✓ DOM Select matching safety verified (never selects 1970 on empty, selects 2026)');

// 8. Test Programming Languages vs Spoken Languages
console.log('8. Testing Programming Languages vs Spoken Languages...');
assert.strictEqual(utils.isSpokenLanguageText('English, Kannada, Telugu, Hindi'), true);
assert.strictEqual(utils.isSpokenLanguageText('JavaScript, Python'), false);
assert.strictEqual(utils.isProgrammingLanguageText('JavaScript, Python'), true);
assert.strictEqual(utils.isProgrammingLanguageText('English, Hindi'), false);

const programmingLangField = {
  id: 'f-prog-lang',
  tag: 'input',
  type: 'text',
  label: 'What programming language do you want to code in?'
};

const personalDetailsWithLanguages = {
  'pf-languages': 'English, Kannada, Telugu, Hindi',
  'pf-skills': 'Node.js, JavaScript, Express.js, Python, REST APIs, MongoDB'
};

const progLangRes = directFiller.tryDirectFill(programmingLangField, personalDetailsWithLanguages, sampleStructuredProfile);
assert.ok(progLangRes);
assert.notStrictEqual(progLangRes.value, 'English, Kannada, Telugu, Hindi', 'Programming language field must NEVER be filled with spoken languages!');
assert.strictEqual(progLangRes.value, 'JavaScript', 'Singular programming language question should yield JavaScript');
console.log('  ✓ Programming language question correctly filled with JavaScript (not spoken languages)');

// Test spoken language question
const spokenLangField = {
  id: 'f-spoken-lang',
  tag: 'input',
  type: 'text',
  label: 'Languages spoken'
};
const spokenLangRes = directFiller.tryDirectFill(spokenLangField, personalDetailsWithLanguages, sampleStructuredProfile);
assert.ok(spokenLangRes);
assert.strictEqual(spokenLangRes.value, 'English, Kannada, Telugu, Hindi');
console.log('  ✓ Spoken language question correctly filled with English, Kannada, Telugu, Hindi');

// Test sanitizer
const progSanitized = evaluator.sanitizeValues(
  [{ id: 'f-prog', value: 'English, Kannada, Telugu, Hindi' }],
  [{ id: 'f-prog', label: 'What programming language do you want to code in?' }],
  'TK Vamshi Krishna\nSkills: JavaScript, Python, Node.js'
);
assert.strictEqual(progSanitized[0].value, 'JavaScript');
console.log('  ✓ Sanitizer replaced spoken languages with JavaScript in programming language field');

// 9. Testing Company Name vs Candidate Name Protection
console.log('9. Testing Company Name vs Candidate Name Protection...');
const companyField = {
  id: 'f-company-name',
  tag: 'input',
  type: 'text',
  label: 'Current/Previous Company Name *'
};
const personalDetailsCandidate = {
  'pf-firstname': 'TK Vamshi',
  'pf-lastname': 'Krishna',
  'pf-email': 'tirumalagirivamshikrishna@gmail.com'
};
const profileWithCompany = {
  experiences: [{ company: 'TechCorp Solutions', title: 'Software Engineer' }]
};
const profileWithoutCompany = {
  experiences: []
};

// 9a. With company in experience, must fill company name (NOT candidate name)
const companyRes = directFiller.tryDirectFill(companyField, personalDetailsCandidate, profileWithCompany);
assert.ok(companyRes);
assert.strictEqual(companyRes.value, 'TechCorp Solutions', 'Must fill experience company name');
assert.notStrictEqual(companyRes.value, 'TK Vamshi Krishna', 'Must NEVER fill candidate name into company field!');
console.log('  ✓ Current/Previous Company Name correctly filled with company (TechCorp Solutions, not candidate name)');

// 9b. Without company in experience, must NOT fill candidate name
const noCompanyRes = directFiller.tryDirectFill(companyField, personalDetailsCandidate, profileWithoutCompany);
if (noCompanyRes) {
  assert.notStrictEqual(noCompanyRes.value, 'TK Vamshi Krishna', 'Must NEVER fill candidate name when no company exists');
  assert.notStrictEqual(noCompanyRes.value, 'TK Vamshi');
}
console.log('  ✓ Without company experience, candidate name is rejected and not filled into company field');

// 9c. Sanitizer rejects candidate name in company field
const companySanitized = evaluator.sanitizeValues(
  [{ id: 'f-company-name', value: 'TK Vamshi Krishna' }],
  [{ id: 'f-company-name', label: 'Current/Previous Company Name *' }],
  'TK Vamshi Krishna\nSoftware Engineer\nEmail: test@example.com'
);
assert.strictEqual(companySanitized[0].value, '', 'Sanitizer must clear candidate name from company field');
assert.strictEqual(companySanitized[0].confidence, 'low');
console.log('  ✓ Sanitizer successfully cleared candidate name from Current/Previous Company Name field');

console.log('\nAll tests passed successfully! 🚀');
