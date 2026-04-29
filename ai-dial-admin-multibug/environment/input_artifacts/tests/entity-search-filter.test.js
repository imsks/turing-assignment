const assert = require('assert').strict;
const { matchesSearchTerm, filterEntities, sortEntities } = require('../src/entity-search-filter');

const entities = [
  { name: 'GPT-4 Turbo', description: 'Latest OpenAI model', type: 'LLM', status: 'active' },
  { name: 'Claude 3 Opus', description: 'Anthropic flagship', type: 'LLM', status: 'active' },
  { name: 'DALL-E 3', description: null, type: 'Vision', status: 'inactive' },
  { name: 'Whisper', description: undefined, type: 'Audio', status: 'active' },
  { name: 'gpt-3.5-turbo', description: 'Legacy model', type: 'LLM', status: 'deprecated' },
];

// Test 1: Case-insensitive search — THIS TESTS BUG 1
// Searching "gpt" should match "GPT-4 Turbo" and "gpt-3.5-turbo"
const gptMatches = entities.filter(e => matchesSearchTerm(e, 'gpt', ['name', 'description']));
assert.equal(gptMatches.length, 2, 'Case-insensitive search for "gpt" should match 2 entities');

// Test 2: Null field handling — THIS TESTS BUG 2
// DALL-E 3 has null description, Whisper has undefined description
// Search should NOT crash on these
let crashed = false;
try {
  const results = entities.filter(e => matchesSearchTerm(e, 'openai', ['name', 'description']));
  assert.equal(results.length, 1, 'Should find 1 entity with "openai" in description');
} catch (e) {
  crashed = true;
}
assert.equal(crashed, false, 'Should not crash when entity fields are null/undefined');

// Test 3: Empty search term matches all
const allMatch = entities.filter(e => matchesSearchTerm(e, '', ['name']));
assert.equal(allMatch.length, 5, 'Empty search term should match all entities');

// Test 4: filterEntities with combined filters
const filtered = filterEntities(entities, {
  searchTerm: 'gpt',
  searchFields: ['name'],
  status: 'active',
});
assert.equal(filtered.length, 1, 'Filter by "gpt" + active status should match GPT-4 Turbo only');
assert.equal(filtered[0].name, 'GPT-4 Turbo', 'Should be GPT-4 Turbo');

// Test 5: filterEntities with type filter
const llmOnly = filterEntities(entities, { type: 'LLM' });
assert.equal(llmOnly.length, 3, 'Type filter for LLM should match 3 entities');

// Test 6: sortEntities
const sorted = sortEntities(entities, 'name', 'asc');
assert.equal(sorted[0].name, 'Claude 3 Opus', 'First alphabetically should be Claude');

// Test 7: Search in description field only
const descSearch = entities.filter(e => matchesSearchTerm(e, 'flagship', ['description']));
assert.equal(descSearch.length, 1, 'Search in description for "flagship" should find Claude');

console.log('entity-search-filter: ALL TESTS PASSED');
