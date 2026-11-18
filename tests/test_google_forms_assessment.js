// JobFill AI — Test Google Forms Technical Assessment Questions & Checkbox/Radio Groups
const assert = require('assert');

console.log('Testing Google Forms Technical Assessment Questions & Checkbox/Radio Groups...\n');

// Mock browser global environment
global.window = global;
global.self = global;
global.CSS = { escape: (s) => String(s).replace(/["\\]/g, '\\$&') };

require('../src/shared/utils/utils.js');
require('../src/shared/constants/rules.js');
require('../src/content/filler/direct-filler.js');

const directFiller = global.window.JobFill.DirectFiller;
assert(directFiller, 'DirectFiller must be defined');

const personalDetails = {
  'pf-firstname': 'TK Vamshi',
  'pf-lastname': 'Krishna',
  'pf-skills': 'Node.js, Express, React, MongoDB, SQL, Python, Redis',
  'pf-experience': '' // Fresher
};

const structuredProfile = {
  education: [{ school: 'VIT', degree: 'M.Tech', fieldOfStudy: 'CSE', graduationYear: '2026' }],
  experiences: []
};

// 1. Data Engineering Experience (Checkbox Group)
console.log('1. Testing Data Engineering Experience (Checkbox group)...');
const dataEngField = {
  id: 'f-de',
  tag: 'checkbox-group',
  label: 'How many years of experience do you have in Data Engineering? *',
  options: [
    { value: '0–2 years', text: '0–2 years' },
    { value: '2 - 4 Years', text: '2 - 4 Years' },
    { value: '4 - 6 Years', text: '4 - 6 Years' },
    { value: '6+ Years', text: '6+ Years' }
  ]
};
const res1 = directFiller.tryDirectFill(dataEngField, personalDetails, structuredProfile);
assert(res1, 'Must return direct fill for Data Engineering experience');
assert.strictEqual(res1.value, '0–2 years');
console.log('  ✓ Data Engineering experience matched:', res1.value);

// 2. Backend Technologies (Radio Group)
console.log('2. Testing Backend Technologies (Radio group)...');
const backendField = {
  id: 'f-be',
  tag: 'radio-group',
  label: 'Which backend technologies have you worked with professionally? *',
  options: [
    { value: 'Java with Spring Boot', text: 'Java with Spring Boot' },
    { value: 'B. Node.js / Python / other backend frameworks', text: 'B. Node.js / Python / other backend frameworks' },
    { value: 'C. Multiple backend technologies, including Java/Spring Boot', text: 'C. Multiple backend technologies, including Java/Spring Boot' },
    { value: 'D. No professional backend development experience', text: 'D. No professional backend development experience' }
  ]
};
const res2 = directFiller.tryDirectFill(backendField, personalDetails, structuredProfile);
assert(res2, 'Must return direct fill for backend technologies');
assert.strictEqual(res2.value, 'B. Node.js / Python / other backend frameworks');
console.log('  ✓ Backend technologies matched:', res2.value);

// 3. REST APIs Experience (Checkbox Group)
console.log('3. Testing REST APIs Experience (Checkbox group)...');
const restApiField = {
  id: 'f-api',
  tag: 'checkbox-group',
  label: 'How would you rate your experience in designing and developing REST APIs?',
  options: [
    { value: 'Basic CRUD API development', text: 'Basic CRUD API development' },
    { value: 'B. REST APIs with validation, authentication and error handling', text: 'B. REST APIs with validation, authentication and error handling' },
    { value: 'C. Scalable APIs with pagination, versioning and backward compatibility', text: 'C. Scalable APIs with pagination, versioning and backward compatibility' },
    { value: 'D. Limited or no hands-on experience', text: 'D. Limited or no hands-on experience' }
  ]
};
const res3 = directFiller.tryDirectFill(restApiField, personalDetails, structuredProfile);
assert(res3, 'Must return direct fill for REST APIs');
assert.strictEqual(res3.value, 'B. REST APIs with validation, authentication and error handling');
console.log('  ✓ REST APIs experience matched:', res3.value);

// 4. SQL & Relational Databases (Radio Group)
console.log('4. Testing SQL & Relational Databases (Radio group)...');
const sqlField = {
  id: 'f-sql',
  tag: 'radio-group',
  label: 'What is your / How strong is your experience with SQL and relational databases? Level of proficiency in Python and SQL?',
  options: [
    { value: 'Basic SQL queries (SELECT, INSERT, UPDATE)', text: 'Basic SQL queries (SELECT, INSERT, UPDATE)' },
    { value: 'B. Joins, subqueries and relational data modelling', text: 'B. Joins, subqueries and relational data modelling' },
    { value: 'C. Indexing, query optimization and execution plans', text: 'C. Indexing, query optimization and execution plans' },
    { value: 'D. No practical experience', text: 'D. No practical experience' }
  ]
};
const res4 = directFiller.tryDirectFill(sqlField, personalDetails, structuredProfile);
assert(res4, 'Must return direct fill for SQL & databases');
assert.strictEqual(res4.value, 'B. Joins, subqueries and relational data modelling');
console.log('  ✓ SQL & databases matched:', res4.value);

// 5. Redis / Caching Technology (Radio Group)
console.log('5. Testing Redis / Caching Technology (Radio group)...');
const redisField = {
  id: 'f-redis',
  tag: 'radio-group',
  label: 'Have you worked with Redis or any other caching technology?',
  options: [
    { value: 'Yes, implemented caching with expiry and invalidation strategies', text: 'Yes, implemented caching with expiry and invalidation strategies' },
    { value: 'B. Yes, used basic caching mechanisms', text: 'B. Yes, used basic caching mechanisms' },
    { value: 'C. Theoretical understanding only', text: 'C. Theoretical understanding only' },
    { value: 'D. No experience', text: 'D. No experience' }
  ]
};
const res5 = directFiller.tryDirectFill(redisField, personalDetails, structuredProfile);
assert(res5, 'Must return direct fill for Redis / caching');
assert.strictEqual(res5.value, 'Yes, implemented caching with expiry and invalidation strategies');
console.log('  ✓ Redis caching matched:', res5.value);

// 6. Production Debugging & Optimization (Radio Group)
console.log('6. Testing Production Debugging & Optimization (Radio group)...');
const debugField = {
  id: 'f-debug',
  tag: 'radio-group',
  label: 'Have you worked on production debugging and performance optimization? *',
  options: [
    { value: 'Yes, using logs, metrics and tracing', text: 'Yes, using logs, metrics and tracing' },
    { value: 'B. Yes, mainly debugging application errors and logs', text: 'B. Yes, mainly debugging application errors and logs' },
    { value: 'C. Only supported production issue resolution', text: 'C. Only supported production issue resolution' },
    { value: 'D. No production debugging experience', text: 'D. No production debugging experience' }
  ]
};
const res6 = directFiller.tryDirectFill(debugField, personalDetails, structuredProfile);
assert(res6, 'Must return direct fill for production debugging');
assert.strictEqual(res6.value, 'Yes, using logs, metrics and tracing');
console.log('  ✓ Production debugging matched:', res6.value);

console.log('\n🎉 ALL 6 GOOGLE FORMS ASSESSMENT TESTS PASSED! 🚀');
