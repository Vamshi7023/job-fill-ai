// Test to verify field-scanner is 100% passive (never clicks or opens elements on scan)
const assert = require('assert');
const path = require('path');

// Mock browser global environment
let clickCount = 0;
let dispatchEventCount = 0;

global.window = global;
global.getComputedStyle = () => ({ display: 'block', visibility: 'visible', opacity: '1' });
global.document = {
  title: 'Job Application',
  createElement: () => ({ style: {}, appendChild: () => {} }),
  documentElement: { appendChild: () => {} },
  body: { querySelectorAll: () => [] },
  querySelector: () => null,
  querySelectorAll: (selector) => {
    if (selector.includes('input')) {
      return [
        {
          tagName: 'SELECT',
          name: 'country',
          options: [
            { value: '', textContent: '-- Select Country --' },
            { value: 'IN', textContent: 'India' },
            { value: 'US', textContent: 'United States' }
          ],
          disabled: false,
          readOnly: false,
          getBoundingClientRect: () => ({ width: 100, height: 30 }),
          getAttribute: () => null,
          setAttribute: () => {},
          closest: () => null,
          click: () => { clickCount++; },
          dispatchEvent: () => { dispatchEventCount++; }
        },
        {
          tagName: 'INPUT',
          type: 'text',
          name: 'role',
          getBoundingClientRect: () => ({ width: 100, height: 30 }),
          getAttribute: (attr) => attr === 'role' ? 'combobox' : null,
          disabled: false,
          readOnly: false,
          setAttribute: () => {},
          closest: () => null,
          click: () => { clickCount++; },
          dispatchEvent: () => { dispatchEventCount++; }
        }
      ];
    }
    return [];
  }
};
global.location = { href: 'https://careers.example.com/apply' };
global.CSS = { escape: (s) => s };

// Load modules
const projectRoot = path.join(__dirname, '..');
require(path.join(projectRoot, 'src/shared/utils/utils.js'));
require(path.join(projectRoot, 'src/shared/constants/rules.js'));
require(path.join(projectRoot, 'src/content/detection/label-detector.js'));
require(path.join(projectRoot, 'src/content/detection/field-scanner.js'));

const scanner = global.JobFill.FieldScanner;

console.log('Testing FieldScanner 100% passive scanning...');

const result = scanner.scanFields();

// Verify scan results
assert.ok(result.fields.length >= 2, 'Should scan fields');
assert.strictEqual(clickCount, 0, 'FieldScanner must NEVER click any element during scan');
assert.strictEqual(dispatchEventCount, 0, 'FieldScanner must NEVER dispatch events during scan');

console.log('✓ 100% passive scanning verified: ZERO clicks, ZERO dispatchEvents on page load!\n');
