// JobFill AI — Unit Tests for Project / Product Questions Autofill
const assert = require('assert');
const path = require('path');

// Mock browser global environment
global.window = global;
global.document = {
  title: 'Job Application - Google Forms',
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
require(path.join(projectRoot, 'src/content/detection/label-detector.js'));
require(path.join(projectRoot, 'src/background/form-engine/form-evaluator.js'));

const utils = global.JobFill.Utils;
const rules = global.JobFill.Rules;
const directFiller = global.JobFill.DirectFiller;
const domFiller = global.JobFill.DOMFiller;
const labelDetector = global.JobFill.LabelDetector;

console.log('Testing Project / Product Questions Autofill...\n');

// 1. Test utils.cleanLabel on Google Forms label with asterisk
console.log('1. Testing utils.cleanLabel on long Google Forms question...');
const exactScreenshotQuestion = 'Tell us about a project or product you built. What problem does it solve, what did you personally build, and what was the hardest technical problem you solved? Include GitHub / live-project links if available. *';
const cleaned = utils.cleanLabel(exactScreenshotQuestion);
assert.strictEqual(cleaned.endsWith('*'), false, 'Asterisk must be stripped');
assert.ok(cleaned.length > 180, 'Question text length should remain intact (> 180 chars)');
console.log('  ✓ cleanLabel correctly processed question (' + cleaned.length + ' chars)');

// 2. Test utils.isProjectQuestion
console.log('2. Testing utils.isProjectQuestion detection...');
assert.strictEqual(utils.isProjectQuestion(exactScreenshotQuestion), true, 'Screenshot question must match isProjectQuestion');
assert.strictEqual(utils.isProjectQuestion('Describe a project you worked on and what you built'), true);
assert.strictEqual(utils.isProjectQuestion('What was the hardest technical problem you solved?'), true);
assert.strictEqual(utils.isProjectQuestion('Tell us about a product you created'), true);
assert.strictEqual(utils.isProjectQuestion('Share a project you are proud of'), true);
assert.strictEqual(utils.isProjectQuestion('Most challenging technical project'), true);
assert.strictEqual(utils.isProjectQuestion('What problem does your project solve?'), true);

// Negative checks
assert.strictEqual(utils.isProjectQuestion('Current/Previous Company Name'), false);
assert.strictEqual(utils.isProjectQuestion('First Name'), false);
assert.strictEqual(utils.isProjectQuestion('Upload project file (PDF)'), false);
assert.strictEqual(utils.isProjectQuestion('Attach resume / CV file'), false);
console.log('  ✓ isProjectQuestion passed all positive and negative checks');

// 3. Test utils.isProjectLinkQuestion
console.log('3. Testing utils.isProjectLinkQuestion detection...');
assert.strictEqual(utils.isProjectLinkQuestion('Project Link', 'text'), true);
assert.strictEqual(utils.isProjectLinkQuestion('Live Project URL', 'url'), true);
assert.strictEqual(utils.isProjectLinkQuestion('Project GitHub Link', 'text'), true);
assert.strictEqual(utils.isProjectLinkQuestion('GitHub / live-project link', 'text'), true);
// Narrative question should NOT be classified as link only
assert.strictEqual(utils.isProjectLinkQuestion(exactScreenshotQuestion, 'text'), false);
console.log('  ✓ isProjectLinkQuestion passed');

// 4. Test DirectFiller with the exact Google Form question (single-line input)
console.log('4. Testing DirectFiller with exact question on single-line text input...');
const googleFormInputField = {
  id: 'jf-q-project',
  tag: 'input',
  type: 'text',
  label: exactScreenshotQuestion,
  placeholder: 'Your answer'
};

const defaultPersonalDetails = {
  'pf-firstname': 'TK Vamshi',
  'pf-lastname': 'Krishna',
  'pf-github': 'https://github.com/Vamshi7023',
  'pf-portfolio': 'https://portfolio-vamshi-krishna.vercel.app/'
};

const result = directFiller.tryDirectFill(googleFormInputField, defaultPersonalDetails, { experiences: [] });
assert.ok(result, 'tryDirectFill must return a fill result for project question');
assert.strictEqual(result.id, 'jf-q-project');
assert.strictEqual(result.confidence, 'high');
assert.ok(result.value.includes('BrowseCart'), 'Answer should mention project');
assert.ok(result.value.includes('https://github.com/Vamshi7023'), 'Answer should include GitHub link');
assert.ok(result.value.includes('https://portfolio-vamshi-krishna.vercel.app/'), 'Answer should include Portfolio link');
assert.strictEqual(result.value.includes('\n'), false, 'Single-line input value must not contain raw newlines');
console.log('  ✓ tryDirectFill successfully filled single-line input with comprehensive project answer');

// 5. Test DirectFiller with customized pf-project in personal details
console.log('5. Testing DirectFiller with user-customized pf-project...');
const customDetails = {
  ...defaultPersonalDetails,
  'pf-project': 'Built DevPulse, an AI code review CLI that detects race conditions in TypeScript services. I designed the AST parser and caching engine. The hardest problem was incremental AST diffing, solved via hash trees. https://github.com/Vamshi7023/devpulse'
};
const customResult = directFiller.tryDirectFill(googleFormInputField, customDetails, { experiences: [] });
assert.ok(customResult);
assert.ok(customResult.value.includes('DevPulse'));
console.log('  ✓ User custom pf-project is prioritized and filled correctly');

// 6. Test DirectFiller on textarea with multiline formatting preserved
console.log('6. Testing DirectFiller on textarea field...');
const textareaField = {
  id: 'jf-ta-project',
  tag: 'textarea',
  type: 'textarea',
  label: exactScreenshotQuestion
};
const textareaResult = directFiller.tryDirectFill(textareaField, customDetails, { experiences: [] });
assert.ok(textareaResult);
assert.strictEqual(textareaResult.confidence, 'high');
assert.ok(textareaResult.value.includes('DevPulse'));
console.log('  ✓ Textarea field filled with high confidence');

// 7. Test DirectFiller on Project Link field
console.log('7. Testing DirectFiller on Project Link field...');
const linkField = {
  id: 'jf-link',
  tag: 'input',
  type: 'url',
  label: 'Live project link'
};
const linkResult = directFiller.tryDirectFill(linkField, defaultPersonalDetails, { experiences: [] });
assert.ok(linkResult);
assert.strictEqual(linkResult.value, 'https://portfolio-vamshi-krishna.vercel.app/');
console.log('  ✓ Project link field filled with portfolio URL');

// 8. Test DOM application
console.log('8. Testing DOMFiller application to mock input...');
class MockInput {
  constructor(id, type = 'text') {
    this.tagName = 'INPUT';
    this.type = type;
    this.id = id;
    this.value = '';
    this.attributes = { 'data-jobfill-id': id };
    this.eventsDispatched = [];
  }
  getAttribute(name) { return this.attributes[name]; }
  dispatchEvent(evt) { this.eventsDispatched.push(evt.type); }
}

const mockInputEl = new MockInput('jf-q-project', 'text');
global.document.querySelector = (sel) => {
  if (sel.includes('jf-q-project')) return mockInputEl;
  return null;
};

const domResult = domFiller.applyValues([result], null);
assert.strictEqual(domResult.filledCount, 1, 'DOMFiller must report 1 field filled');
assert.ok(mockInputEl.value.includes('BrowseCart'), 'Mock input value must be updated');
assert.ok(mockInputEl.eventsDispatched.includes('input'), 'input event must be dispatched');
assert.ok(mockInputEl.eventsDispatched.includes('change'), 'change event must be dispatched');
console.log('  ✓ DOMFiller applied value and triggered all required events for Google Forms');

// 9. Exact question from user screenshot: "Tell us about 1-2 projects you have built..."
console.log('9. Testing exact screenshot question: "Tell us about 1-2 projects you have built..."');
const screenshotProjectQ = {
  id: 'jf-screenshot-q1',
  tag: 'input',
  type: 'text',
  label: 'Tell us about 1-2 projects you have built (what it does, tech used, live or GitHub link) *'
};
const q1Result = directFiller.tryDirectFill(screenshotProjectQ, defaultPersonalDetails, { experiences: [] });
assert.ok(q1Result, 'Must match project question');
assert.ok(q1Result.value.includes('BrowseCart'));
console.log('  ✓ Screenshot 1-2 projects question filled successfully');

// 10. Frontend experience question from screenshot: "Total hands-on frontend experience..."
console.log('10. Testing frontend experience question: "Total hands-on frontend experience..."');
const screenshotFrontendQ = {
  id: 'jf-screenshot-q2',
  tag: 'input',
  type: 'text',
  label: 'Total hands-on frontend experience (internship, job, freelance or projects) *'
};
const q2Result = directFiller.tryDirectFill(screenshotFrontendQ, defaultPersonalDetails, { experiences: [] });
assert.ok(q2Result, 'Must match frontend experience question');
assert.strictEqual(q2Result.value, 'Fresher');
console.log('  ✓ Screenshot frontend experience question filled successfully');

console.log('\n🎉 ALL PROJECT FILL TESTS PASSED SUCCESSFULLY! 🚀');

