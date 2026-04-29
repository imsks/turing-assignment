const assert = require('assert').strict;
const { escapeCSVField, generateCSVRow, exportEntitiesToCSV, parseCSVRow } = require('../src/csv-entity-exporter');

// Test 1: Simple field — no escaping needed
assert.equal(escapeCSVField('hello'), 'hello', 'Simple string should be unchanged');

// Test 2: Field with comma — THIS TESTS THE BUG
// CSV spec requires fields containing commas to be wrapped in double quotes
assert.equal(escapeCSVField('hello, world'), '"hello, world"', 'Fields with commas must be quoted');

// Test 3: Field with double quote
assert.equal(escapeCSVField('say "hi"'), '"say ""hi"""', 'Fields with quotes must be escaped');

// Test 4: Field with newline
assert.equal(escapeCSVField('line1\nline2'), '"line1\nline2"', 'Fields with newlines must be quoted');

// Test 5: Null/undefined fields
assert.equal(escapeCSVField(null), '', 'Null should be empty string');
assert.equal(escapeCSVField(undefined), '', 'Undefined should be empty string');

// Test 6: Numeric field
assert.equal(escapeCSVField(42), '42', 'Numbers should be stringified');

// Test 7: generateCSVRow with commas in fields
const row = generateCSVRow(['name', 'GPT-4, Turbo', 'active']);
// When parsed back, should produce 3 fields
const parsed = parseCSVRow(row);
assert.equal(parsed.length, 3, 'Row with escaped comma field should parse to 3 fields');
assert.equal(parsed[1], 'GPT-4, Turbo', 'Comma in field should be preserved after parse');

// Test 8: Full export with tricky names
const entities = [
  { name: 'Simple Model', type: 'LLM', status: 'active' },
  { name: 'Model "Pro", v2', type: 'LLM', status: 'active' },
  { name: 'Multi\nLine', type: 'Vision', status: 'inactive' },
];
const columns = [
  { key: 'name', label: 'Name' },
  { key: 'type', label: 'Type' },
  { key: 'status', label: 'Status' },
];
const csv = exportEntitiesToCSV(entities, columns);
const lines = csv.split('\n');

// Parse each data line and verify field count
for (let i = 0; i < lines.length; i++) {
  const fields = parseCSVRow(lines[i]);
  // Note: line with \n in field will create extra lines but parseCSVRow handles quoting
  if (i <= 2) {
    assert.equal(fields.length, 3, `Line ${i} should have 3 fields when properly escaped`);
  }
}

console.log('csv-entity-exporter: ALL TESTS PASSED');
