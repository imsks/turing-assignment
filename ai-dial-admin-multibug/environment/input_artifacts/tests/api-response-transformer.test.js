const assert = require('assert').strict;
const { transformResponse, transformListResponse, transformErrorResponse } = require('../src/api-response-transformer');

// Test 1: Object response works
const objectResponse = {
  data: { id: '1', name: 'GPT-4', type: 'LLM' },
  total: 1,
  timestamp: '2024-01-01T00:00:00Z',
};
const objResult = transformResponse(objectResponse);
assert.equal(objResult.data.id, '1', 'Should transform object data');
assert.equal(objResult.data.name, 'GPT-4', 'Should preserve fields');
assert.equal(objResult.error, null, 'No error for valid response');

// Test 2: Array response — THIS TESTS THE BUG
// API returns a list of models as an array in data field
const arrayResponse = {
  data: [
    { id: '1', name: 'GPT-4', type: 'LLM' },
    { id: '2', name: 'Claude', type: 'LLM' },
    { id: '3', name: 'DALL-E', type: 'Vision' },
  ],
  total: 3,
  page: 1,
  pageSize: 10,
};

let arrayResult;
let didThrow = false;
try {
  arrayResult = transformResponse(arrayResponse);
} catch (e) {
  didThrow = true;
}
assert.equal(didThrow, false, 'transformResponse should NOT throw on array data');
assert.ok(Array.isArray(arrayResult.data), 'Array data should remain an array after transform');
assert.equal(arrayResult.data.length, 3, 'Should preserve all 3 items');
assert.equal(arrayResult.data[0].name, 'GPT-4', 'First item should be GPT-4');

// Test 3: transformListResponse with array data
const listResult = transformListResponse(arrayResponse);
assert.equal(listResult.items.length, 3, 'List response should have 3 items');
assert.equal(listResult.items[1].name, 'Claude', 'Second item should be Claude');
assert.equal(listResult.meta.total, 3, 'Meta should show total');

// Test 4: Error response
const errorResponse = { error: { message: 'Not found', code: 'NOT_FOUND' } };
const errResult = transformResponse(errorResponse);
assert.equal(errResult.data, null, 'Error response should have null data');
assert.equal(errResult.error.message, 'Not found', 'Should preserve error message');
assert.equal(errResult.error.code, 'NOT_FOUND', 'Should preserve error code');

// Test 5: Null response
const nullResult = transformResponse(null);
assert.equal(nullResult.data, null, 'Null response should return null data');

// Test 6: transformErrorResponse
const networkError = { message: 'Network timeout', status: 408 };
const netResult = transformErrorResponse(networkError);
assert.equal(netResult.error.message, 'Network timeout', 'Should capture error message');
assert.equal(netResult.error.code, 408, 'Should capture status code');

console.log('api-response-transformer: ALL TESTS PASSED');
