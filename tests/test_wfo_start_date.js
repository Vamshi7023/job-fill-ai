// JobFill AI — Unit Tests: WFO Yes/No + Availability to Start fixes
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
global.location = { href: 'https://docs.google.com/forms/test' };
global.CSS = { escape: (s) => s };

const projectRoot = path.join(__dirname, '..');
require(path.join(projectRoot, 'src/shared/utils/utils.js'));
require(path.join(projectRoot, 'src/shared/constants/rules.js'));
require(path.join(projectRoot, 'src/content/filler/direct-filler.js'));

const df = global.JobFill.DirectFiller;
const pd = {
  'pf-firstname': 'Vamshi', 'pf-lastname': 'Krishna', 'pf-email': 'test@test.com',
  'pf-phone': '+919876543210', 'pf-work-mode': 'Yes',
  'pf-comfortable-location': 'Yes', 'pf-in-person': 'Yes',
  'pf-notice-period': 'Immediate'
};
const sp = { experiences: [], education: [] };

let pass = 0, fail = 0;
function assert(label, cond, got) {
  if (cond) { console.log(`  ✓ ${label}`); pass++; }
  else { console.error(`  ✗ FAIL: ${label} — got: ${JSON.stringify(got)}`); fail++; }
}

console.log('Testing WFO Yes/No + Availability to Start fixes...\n');

// 1. Radio group: "Are you comfortable with work from office setup for next 6 months? Noida Location"
const r1 = df.tryDirectFill({
  id: 'f1', label: 'Are you comfortable with work from office setup for next 6 months? Noida Location',
  tag: 'radio-group', type: '',
  options: [{ value: 'Yes', text: 'Yes' }, { value: 'No', text: 'No' }]
}, pd, sp);
assert('WFO Yes/No radio — matched rule', !!r1, r1);
assert('WFO Yes/No radio — value is Yes', r1?.value === 'Yes', r1?.value);

// 2. Text input: "If shortlisted, when would you be available to start?"
const r2 = df.tryDirectFill({
  id: 'f2', label: 'If shortlisted, when would you be available to start?',
  tag: 'input', type: 'text', placeholder: 'Your answer'
}, pd, sp);
assert('Start availability text — matched rule', !!r2, r2);
assert('Start availability text — has value', r2 && r2.value && r2.value.length > 0, r2?.value);

// 3. Generic WFO text question (non-radio)
const r3 = df.tryDirectFill({
  id: 'f3', label: 'Are you comfortable with work from office?',
  tag: 'input', type: 'text', placeholder: ''
}, pd, sp);
assert('WFO comfort text input — matched', !!r3, r3);

// 4. Existing pattern: "When can you join?"
const r4 = df.tryDirectFill({
  id: 'f4', label: 'When can you join?', tag: 'input', type: 'text'
}, pd, sp);
assert('When can you join — matched', !!r4, r4);

// 5. "When would you be available to start?" (simpler phrasing)
const r5 = df.tryDirectFill({
  id: 'f5', label: 'When would you be available to start?', tag: 'input', type: 'text'
}, pd, sp);
assert('When available to start — matched', !!r5, r5);

// 6. Location-specific WFO (Gurugram)
const r6 = df.tryDirectFill({
  id: 'f6', label: 'Are you comfortable with office setup in Gurugram?',
  tag: 'radio-group', type: '',
  options: [{ value: 'Yes', text: 'Yes' }, { value: 'No', text: 'No' }]
}, pd, sp);
assert('WFO Gurugram Yes/No radio — matched', !!r6, r6);
assert('WFO Gurugram — value is Yes', r6?.value === 'Yes', r6?.value);

// 7. Shortlisted availability — with 2-week notice
const pd2 = { ...pd, 'pf-notice-period': '2 weeks' };
const r7 = df.tryDirectFill({
  id: 'f7', label: 'If shortlisted, when would you be available to start?',
  tag: 'input', type: 'text'
}, pd2, sp);
assert('Start date with 2-week notice — matched', !!r7, r7);
assert('Start date with notice — returns notice value', r7?.value === '2 weeks', r7?.value);

// 8. "When can you start" — typical short form
const r8 = df.tryDirectFill({
  id: 'f8', label: 'When can you start?', tag: 'input', type: 'text'
}, pd, sp);
assert('When can you start — matched', !!r8, r8);

console.log(`\n${fail === 0 ? '🎉 ALL TESTS PASSED! 🚀' : `❌ ${fail} FAILED, ${pass} passed`}`);
if (fail > 0) process.exit(1);
