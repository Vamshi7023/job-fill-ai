const assert = require('assert');

console.log('Testing File Attachment & Keka/Portal File Upload Compatibility...\n');

// Mock browser environment
global.window = global;
global.document = {
  querySelector: () => null,
  querySelectorAll: () => [],
  body: {}
};
global.CSS = { escape: (s) => s };

class MockEvent {
  constructor(type, init = {}) {
    this.type = type;
    this.bubbles = !!init.bubbles;
    this.cancelable = !!init.cancelable;
  }
}
global.Event = MockEvent;
global.DragEvent = MockEvent;

if (typeof atob === 'undefined') {
  global.atob = (str) => Buffer.from(str, 'base64').toString('binary');
}

global.File = class MockFile {
  constructor(bits, name, options = {}) {
    this.bits = bits;
    this.name = name;
    this.type = options.type || '';
    this.lastModified = options.lastModified || Date.now();
  }
};

global.DataTransfer = class MockDataTransfer {
  constructor() {
    this.items = {
      list: [],
      add: (file) => this.items.list.push(file)
    };
  }
  get files() {
    return this.items.list;
  }
};

global.HTMLInputElement = class MockHTMLInputElement {};

// Load DOMFiller
// Setup root.JobFill namespace
global.window.JobFill = global.window.JobFill || {};
global.window.JobFill.Utils = {
  isProjectQuestion: () => false,
  isProjectLinkQuestion: () => false,
  cleanLabel: (s) => s
};

require('../src/content/filler/dom-filler.js');
const domFiller = global.window.JobFill.DOMFiller;

assert(domFiller, 'DOMFiller must be loaded');

// Helper to create a mock file input
function createMockFileInput() {
  const eventsDispatched = [];
  return {
    tagName: 'INPUT',
    type: 'file',
    style: {},
    files: [],
    dispatchEvent(evt) {
      eventsDispatched.push(evt.type);
      return true;
    },
    closest(selector) {
      return {
        tagName: 'DIV',
        className: 'keka-file-upload',
        style: {},
        dispatchEvent: (evt) => eventsDispatched.push('container:' + evt.type)
      };
    },
    _events: eventsDispatched
  };
}

// Sample valid PDF base64
const samplePdfBase64 = Buffer.from('%PDF-1.4 sample resume content').toString('base64');

// 1. Test attachment with fileData.data (legacy stored format)
console.log('1. Testing attachment with fileData.data (legacy saved resumes)...');
const input1 = createMockFileInput();
const fileData1 = {
  name: 'Vamshi_Resume.pdf',
  size: 1024,
  type: 'application/pdf',
  data: samplePdfBase64
};
const res1 = domFiller.attachFileToInput(input1, fileData1);
assert.strictEqual(res1, true, 'Should succeed with fileData.data');
assert(input1._events.includes('change'), 'Must dispatch change event');
assert(input1._events.includes('input'), 'Must dispatch input event');
assert(input1._events.includes('drop'), 'Must dispatch drop event');
assert(input1._events.includes('container:drop'), 'Must dispatch drop event on container');
assert.strictEqual(input1.style.outline, '2px solid #34d399', 'Outline must be green');
console.log('  ✓ Legacy fileData.data attached successfully');

// 2. Test attachment with fileData.dataBase64
console.log('2. Testing attachment with fileData.dataBase64...');
const input2 = createMockFileInput();
const fileData2 = {
  name: 'Vamshi_Resume.pdf',
  size: 1024,
  type: 'application/pdf',
  dataBase64: samplePdfBase64
};
const res2 = domFiller.attachFileToInput(input2, fileData2);
assert.strictEqual(res2, true, 'Should succeed with fileData.dataBase64');
assert(input2._events.includes('change'), 'Must dispatch change event');
console.log('  ✓ fileData.dataBase64 attached successfully');

// 3. Test attachment with data URI prefix
console.log('3. Testing attachment with data URI prefix...');
const input3 = createMockFileInput();
const fileData3 = {
  name: 'Vamshi_Resume.pdf',
  size: 1024,
  type: 'application/pdf',
  data: `data:application/pdf;base64,${samplePdfBase64}`
};
const res3 = domFiller.attachFileToInput(input3, fileData3);
assert.strictEqual(res3, true, 'Should succeed with data URI prefix');
console.log('  ✓ data URI scheme prefix stripped and attached successfully');

// 4. Test safe handling of null / undefined fileData (should not throw DOMException)
console.log('4. Testing resilience against null/empty file data...');
const input4 = createMockFileInput();
const res4 = domFiller.attachFileToInput(input4, null);
assert.strictEqual(res4, false, 'Should return false without throwing');
const res4b = domFiller.attachFileToInput(input4, {});
assert.strictEqual(res4b, false, 'Should return false for empty object without throwing');
console.log('  ✓ Handled gracefully with zero unhandled exceptions');

// 5. Test applyValues with file field
console.log('5. Testing applyValues integration for file input...');
const input5 = createMockFileInput();
global.document.querySelector = (sel) => {
  if (sel.includes('field-resume')) return input5;
  return null;
};
const applyRes = domFiller.applyValues([
  { id: 'field-resume', value: 'UPLOAD_RESUME', confidence: 'high' }
], fileData1);
assert.strictEqual(applyRes.filledCount, 1, 'File input should be counted as filled');
console.log('  ✓ applyValues correctly filled file input with resume file');

console.log('\n🎉 ALL FILE ATTACHMENT TESTS PASSED! 🚀');
