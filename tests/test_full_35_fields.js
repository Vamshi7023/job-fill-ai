// JobFill AI — Comprehensive 35-Field Application Form Autofill Test
const assert = require('assert');
const path = require('path');

// Mock browser environment
global.window = global;
global.document = {
  title: 'Job Application Form',
  createElement: () => ({ style: {}, appendChild: () => {}, dispatchEvent: () => {} }),
  documentElement: { appendChild: () => {} },
  body: {},
  querySelectorAll: () => []
};
global.location = { href: 'https://docs.google.com/forms/d/e/1FAIpQLSc.../viewform' };
global.CSS = { escape: (s) => s };

// Load modules in order
const projectRoot = path.join(__dirname, '..');
require(path.join(projectRoot, 'src/shared/utils/utils.js'));
require(path.join(projectRoot, 'src/shared/constants/rules.js'));
require(path.join(projectRoot, 'src/content/filler/direct-filler.js'));
require(path.join(projectRoot, 'src/content/filler/dom-filler.js'));

const utils = global.JobFill.Utils;
const rules = global.JobFill.Rules;
const directFiller = global.JobFill.DirectFiller;

console.log('Testing 35-Field Application Form Complete Autofill...\n');

const candidateProfile = {
  'pf-firstname': 'TK Vamshi',
  'pf-lastname': 'Krishna',
  'pf-email': 'tirumalagirivamshikrishna@gmail.com',
  'pf-phone': '7660098895',
  'pf-whatsapp': '7660098895',
  'pf-address': 'KHB Diamond Apts Kengeri Satellite town, Bengaluru Karnataka 560060',
  'pf-nationality': 'Indian',
  'pf-languages': 'English, Kannada, Telugu, Hindi',
  'pf-university': 'Vellore Institute of Technology',
  'pf-degree': 'M.Tech',
  'pf-major': 'Computer Science Engineering',
  'pf-gpa': '8.70',
  'pf-gradyear': '2026',
  'pf-10th-marks': '90%',
  'pf-10th-year': '2019',
  'pf-10th-board': 'CBSE',
  'pf-12th-marks': '88%',
  'pf-12th-year': '2021',
  'pf-12th-board': 'CBSE',
  'pf-backlogs': '0',
  'pf-notice-period': 'Immediate',
  'pf-work-mode': 'Hybrid',
  'pf-shifts': 'Yes',
  'pf-linkedin': 'https://www.linkedin.com/in/tkvamshi/',
  'pf-github': 'https://github.com/Vamshi7023',
  'pf-portfolio': 'https://portfolio-vamshi-krishna.vercel.app/',
  'pf-resumelink': '',
  'pf-skills': 'Node.js, Express, React, TypeScript, Redis, MongoDB, SQL, Git, Docker, REST APIs',
  'pf-project': 'Built BrowseCart, a high-performance e-commerce backend service using Node.js, Express, MongoDB, and Redis. It solves high-concurrency catalog searching and checkout performance bottlenecks. I personally architected the RESTful APIs, JWT authentication, and distributed Redis caching layer. The hardest technical problem was solving race conditions and cache invalidation during flash-sale inventory updates, which I solved using Redis distributed locks and atomic database operations. GitHub: https://github.com/Vamshi7023 | Portfolio: https://portfolio-vamshi-krishna.vercel.app/',
  'pf-experience': 'Fresher',
  'pf-current-location': 'Bengaluru',
  'pf-comfortable-location': 'Yes',
  'pf-stipend': '40000',
  'pf-ctc': '450000',
  'pf-in-person': 'Yes',
  'pf-authwork': 'Yes',
  'pf-visa': 'No',
  'pf-gender': 'Male',
  'pf-ethnicity': 'Asian',
  'pf-veteran': 'No',
  'pf-disability': 'No'
};

const structuredProfile = {
  education: [{
    institution: 'Vellore Institute of Technology',
    degree: 'M.Tech',
    field: 'Computer Science and Engineering',
    gpa: '8.70',
    graduationYear: '2026',
    startYear: '2021'
  }],
  experiences: []
};

// Define 35 typical fields found on application forms
const formFields = [
  { id: 'f-1', tag: 'input', type: 'text', label: 'Full Name *' },
  { id: 'f-2', tag: 'input', type: 'email', label: 'Email Address *' },
  { id: 'f-3', tag: 'input', type: 'tel', label: 'Mobile Number *' },
  { id: 'f-4', tag: 'input', type: 'tel', label: 'WhatsApp Number *' },
  { id: 'f-5', tag: 'select', label: 'Gender *', options: [{ value: 'Male', text: 'Male' }, { value: 'Female', text: 'Female' }] },
  { id: 'f-6', tag: 'input', type: 'text', label: 'Current Location *' },
  { id: 'f-7', tag: 'radio-group', label: 'Are you willing to relocate to Bengaluru / Gurugram? *', options: [{ value: 'Yes', text: 'Yes' }, { value: 'No', text: 'No' }] },
  { id: 'f-8', tag: 'input', type: 'text', label: 'College / University Name *' },
  { id: 'f-9', tag: 'input', type: 'text', label: 'Degree / Qualification *' },
  { id: 'f-10', tag: 'input', type: 'text', label: 'Branch / Specialization *' },
  { id: 'f-11', tag: 'input', type: 'text', label: 'College CGPA / GPA *' },
  { id: 'f-12', tag: 'input', type: 'text', label: 'Year of Graduation *' },
  { id: 'f-13', tag: 'input', type: 'text', label: 'Start Year of College' },
  { id: 'f-14', tag: 'input', type: 'text', label: '10th Percentage / CGPA *' },
  { id: 'f-15', tag: 'input', type: 'text', label: '10th Passing Year *' },
  { id: 'f-16', tag: 'input', type: 'text', label: '10th Board *' },
  { id: 'f-17', tag: 'input', type: 'text', label: '12th / Diploma Percentage *' },
  { id: 'f-18', tag: 'input', type: 'text', label: '12th Passing Year *' },
  { id: 'f-19', tag: 'input', type: 'text', label: '12th Board *' },
  { id: 'f-20', tag: 'radio-group', label: 'Do you have any active backlogs / arrears? *', options: [{ value: '0', text: '0 (None)' }, { value: '1', text: '1' }, { value: '2+', text: '2 or more' }] },
  { id: 'f-21', tag: 'select', label: 'Fresher or Experienced? *', options: [{ value: 'Fresher', text: 'Fresher' }, { value: 'Experienced', text: 'Experienced' }] },
  { id: 'f-22', tag: 'input', type: 'text', label: 'Notice Period *' },
  { id: 'f-23', tag: 'radio-group', label: 'Can you join immediately? *', options: [{ value: 'Yes', text: 'Yes, immediately' }, { value: 'No', text: 'No' }] },
  { id: 'f-24', tag: 'radio-group', label: 'Are you available to attend the walk-in drive at our Noida office? *', options: [{ value: 'Yes', text: 'Yes' }, { value: 'No', text: 'No' }, { value: '__other_option__', text: 'Other:' }] },
  { id: 'f-25', tag: 'input', type: 'text', label: 'Current CTC / Stipend' },
  { id: 'f-26', tag: 'input', type: 'text', label: 'Expected CTC' },
  { id: 'f-27', tag: 'select', label: 'Preferred Work Mode *', options: [{ value: 'Work from Office', text: 'Work from Office' }, { value: 'Hybrid', text: 'Hybrid' }, { value: 'Remote', text: 'Remote' }] },
  { id: 'f-28', tag: 'radio-group', label: 'Comfortable with rotational / night shifts? *', options: [{ value: 'Yes', text: 'Yes' }, { value: 'No', text: 'No' }] },
  { id: 'f-29', tag: 'input', type: 'url', label: 'LinkedIn Profile Link *' },
  { id: 'f-30', tag: 'input', type: 'url', label: 'GitHub Profile Link *' },
  { id: 'f-31', tag: 'input', type: 'url', label: 'Portfolio / Website Link *' },
  { id: 'f-32', tag: 'radio-group', label: 'Are you legally authorized to work in India? *', options: [{ value: 'Yes', text: 'Yes' }, { value: 'No', text: 'No' }] },
  { id: 'f-33', tag: 'radio-group', label: 'Do you have any criminal record or disciplinary action? *', options: [{ value: 'Yes', text: 'Yes' }, { value: 'No', text: 'No' }] },
  { id: 'f-34', tag: 'textarea', label: 'Tell us about yourself / Brief Introduction *' },
  { id: 'f-35', tag: 'input', type: 'text', label: 'Tell us about a project or product you built. What problem does it solve, what did you personally build, and what was the hardest technical problem you solved? Include GitHub / live-project links if available. *' }
];

assert.strictEqual(formFields.length, 35, 'Form must contain exactly 35 fields');

let filledCount = 0;
const filledResults = [];

console.log('Evaluating all 35 fields with DirectFiller...');

for (const field of formFields) {
  const result = directFiller.tryDirectFill(field, candidateProfile, structuredProfile);
  if (result && result.value !== '' && result.value !== undefined && result.value !== null) {
    filledCount++;
    filledResults.push({ id: field.id, label: field.label, value: result.value });
    console.log(`  ✓ Field ${field.id}: "${field.label.slice(0, 45)}..." -> "${String(result.value).slice(0, 35)}..."`);
  } else {
    console.error(`  ✗ UNFILLED Field ${field.id}: "${field.label}"`);
  }
}

console.log(`\nResults: ${filledCount} / 35 fields filled!`);
assert.strictEqual(filledCount, 35, `ALL 35 fields must be filled! Only filled ${filledCount}`);

// Additional specific validations:
// Backlogs must be 0
const backlogFill = filledResults.find((r) => r.id === 'f-20');
assert.strictEqual(backlogFill.value, '0', 'Backlog option value must be 0');

// 10th and 12th marks
const marks10 = filledResults.find((r) => r.id === 'f-14');
const marks12 = filledResults.find((r) => r.id === 'f-17');
assert.strictEqual(marks10.value, '90%', '10th marks should be 90%');
assert.strictEqual(marks12.value, '88%', '12th marks should be 88%');

// Disciplinary must be No
const disciplinary = filledResults.find((r) => r.id === 'f-33');
assert.strictEqual(disciplinary.value, 'No', 'Disciplinary record must be No');

// Walk-in drive question (f-24) must match Yes, never Google Drive link!
const walkin = filledResults.find((r) => r.id === 'f-24');
assert.strictEqual(walkin.value, 'Yes', 'Walk-in drive question must be filled with Yes');
assert.strictEqual(walkin.value.includes('drive.google.com'), false, 'Walk-in drive must never receive Google Drive link');

// Work Mode must match Hybrid
const workMode = filledResults.find((r) => r.id === 'f-27');
assert.strictEqual(workMode.value, 'Hybrid', 'Work mode should match Hybrid');

// Single-line project question (f-35)
const projectAns = filledResults.find((r) => r.id === 'f-35');
assert.ok(projectAns.value.includes('BrowseCart'), 'Project answer must include project details');
assert.ok(!projectAns.value.includes('\n'), 'Project answer for single-line input must not contain raw newlines');

console.log('\n🎉 ALL 35/35 FIELDS FILLED SUCCESSFULLY WITH ZERO FAILURES! 🚀');

