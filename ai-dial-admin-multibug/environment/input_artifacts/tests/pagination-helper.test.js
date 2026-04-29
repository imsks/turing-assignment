const assert = require('assert').strict;
const { getTotalPages, getPageOffset, getPageItems, getPaginationState } = require('../src/pagination-helper');

// Test 1: Basic total pages — THIS TESTS THE BUG
// 11 items / 5 per page = 3 pages (not 2)
assert.equal(getTotalPages(11, 5), 3, '11 items / 5 per page should be 3 pages');

// Test 2: Exact division
assert.equal(getTotalPages(10, 5), 2, '10 items / 5 per page should be 2 pages');

// Test 3: Single item overflow
assert.equal(getTotalPages(6, 5), 2, '6 items / 5 per page should be 2 pages');

// Test 4: Single page
assert.equal(getTotalPages(3, 10), 1, '3 items / 10 per page should be 1 page');

// Test 5: Edge cases
assert.equal(getTotalPages(0, 5), 0, '0 items should be 0 pages');
assert.equal(getTotalPages(1, 1), 1, '1 item / 1 per page should be 1 page');

// Test 6: getPageOffset
assert.equal(getPageOffset(1, 10), 0, 'Page 1 offset should be 0');
assert.equal(getPageOffset(2, 10), 10, 'Page 2 offset should be 10');
assert.equal(getPageOffset(3, 5), 10, 'Page 3 with 5 per page offset should be 10');

// Test 7: getPageItems
const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const page1Items = getPageItems(items, 1, 5);
assert.deepEqual(page1Items, [1, 2, 3, 4, 5], 'Page 1 should have first 5 items');
const page3Items = getPageItems(items, 3, 5);
assert.deepEqual(page3Items, [11], 'Page 3 should have last item');

// Test 8: getPaginationState
const state = getPaginationState(11, 1, 5);
assert.equal(state.totalPages, 3, 'Pagination state should show 3 total pages');
assert.equal(state.hasNextPage, true, 'Page 1 of 3 should have next page');
assert.equal(state.hasPreviousPage, false, 'Page 1 should not have previous page');

const lastPageState = getPaginationState(11, 3, 5);
assert.equal(lastPageState.hasNextPage, false, 'Last page should not have next page');
assert.equal(lastPageState.hasPreviousPage, true, 'Last page should have previous page');

// Test 9: Large dataset
assert.equal(getTotalPages(101, 10), 11, '101 items / 10 per page should be 11 pages');
assert.equal(getTotalPages(100, 10), 10, '100 items / 10 per page should be 10 pages');

console.log('pagination-helper: ALL TESTS PASSED');
