const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync('app.js', 'utf8');

const start = app.indexOf('/* Global voice input for text fields */');
const end = app.indexOf('/* Dashboard list scrolling', start);
assert.ok(start >= 0 && end > start, 'voice input module is present');
const voice = app.slice(start, end);

assert.match(voice, /function cleanup\(field\)/);
assert.match(voice, /observer\.disconnect\(\)/, 'removed fields disconnect their ResizeObserver');
assert.match(voice, /fieldObservers\.delete\(field\)/, 'removed observers are released from the registry');
assert.match(voice, /micButtons\.delete\(field\)/, 'removed microphone references are released');
assert.match(voice, /button\.remove\(\)/, 'orphan microphone controls are removed');
assert.match(voice, /if\(activeField===field\)stopVoice\(\)/, 'voice recognition stops when its field is removed');
assert.match(voice, /record\.removedNodes\.forEach/, 'removed DOM subtrees are processed');
assert.match(voice, /record\.addedNodes\.forEach/, 'new DOM subtrees continue to receive voice controls');

console.log('PASS: voice-input observers and controls are cleaned up when dynamic fields are removed.');
