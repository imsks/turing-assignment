const assert = require('assert').strict;
const { formatTimestamp, formatAuditEntry, formatAuditLog } = require('../src/audit-log-formatter');

// Test 1: UTC timestamp (no offset) should remain unchanged
const utcResult = formatTimestamp('2024-06-15T12:30:00Z', 0);
assert.equal(utcResult, '2024-06-15 12:30:00', 'UTC with zero offset should be unchanged');

// Test 2: Timezone conversion — THIS TESTS THE BUG
// Converting UTC to EST (UTC-5) means subtracting 5 hours
// UTC 2024-06-15T12:30:00Z in EST should be 2024-06-15 07:30:00
const estResult = formatTimestamp('2024-06-15T12:30:00Z', -300);
assert.equal(estResult, '2024-06-15 07:30:00', 'UTC 12:30 minus 5h offset should be 07:30 EST');

// Test 3: Positive offset (UTC+5:30 India)
// UTC 2024-06-15T12:30:00Z in IST should be 2024-06-15 18:00:00
const istResult = formatTimestamp('2024-06-15T12:30:00Z', 330);
assert.equal(istResult, '2024-06-15 18:00:00', 'UTC 12:30 plus 5:30h offset should be 18:00 IST');

// Test 4: Day boundary crossing (going backward)
// UTC 2024-06-15T02:00:00Z in EST (UTC-5) should be 2024-06-14 21:00:00
const dayBackResult = formatTimestamp('2024-06-15T02:00:00Z', -300);
assert.equal(dayBackResult, '2024-06-14 21:00:00', 'Should handle crossing day boundary backward');

// Test 5: Day boundary crossing (going forward)
// UTC 2024-06-15T22:00:00Z in IST (UTC+5:30) should be 2024-06-16 03:30:00
const dayForwardResult = formatTimestamp('2024-06-15T22:00:00Z', 330);
assert.equal(dayForwardResult, '2024-06-16 03:30:00', 'Should handle crossing day boundary forward');

// Test 6: Empty/invalid input
assert.equal(formatTimestamp('', 0), '', 'Empty string should return empty');
assert.equal(formatTimestamp(null, 0), '', 'Null should return empty');
assert.equal(formatTimestamp('not-a-date', 0), '', 'Invalid date should return empty');

// Test 7: formatAuditEntry
const entry = {
  id: 'log-001',
  action: 'created',
  entityType: 'model',
  entityId: 'gpt-4',
  entityName: 'GPT-4 Turbo',
  userId: 'admin@example.com',
  timestamp: '2024-06-15T12:30:00Z',
  timezoneOffset: -300,
  changes: [{ field: 'status', from: 'draft', to: 'active' }],
};
const formatted = formatAuditEntry(entry);
assert.equal(formatted.formattedTime, '2024-06-15 07:30:00', 'Entry should format time with offset');
assert.equal(formatted.action, 'created', 'Should preserve action');
assert.ok(formatted.description.includes('GPT-4 Turbo'), 'Description should include entity name');

// Test 8: formatAuditLog batch
const entries = [
  { id: '1', action: 'created', entityType: 'model', entityId: 'm1', userId: 'u1', timestamp: '2024-06-15T10:00:00Z' },
  { id: '2', action: 'updated', entityType: 'app', entityId: 'a1', userId: 'u2', timestamp: '2024-06-15T11:00:00Z' },
];
const log = formatAuditLog(entries, -300);
assert.equal(log.length, 2, 'Should format all entries');
assert.equal(log[0].formattedTime, '2024-06-15 05:00:00', 'First entry should be offset');
assert.equal(log[1].formattedTime, '2024-06-15 06:00:00', 'Second entry should be offset');

console.log('audit-log-formatter: ALL TESTS PASSED');
