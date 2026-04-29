const assert = require('assert').strict;
const { mergeModelConfig, buildFinalConfig } = require('../src/model-config-merger');

// Test 1: Simple merge works
const base1 = { name: 'gpt-4', version: '1.0' };
const override1 = { version: '2.0', maxTokens: 4096 };
const result1 = mergeModelConfig(base1, override1);
assert.equal(result1.name, 'gpt-4', 'Should preserve base name');
assert.equal(result1.version, '2.0', 'Should override version');
assert.equal(result1.maxTokens, 4096, 'Should add new fields');

// Test 2: Deep merge of nested objects — THIS TESTS THE BUG
// When overriding endpoint.timeout, it should preserve endpoint.url
const baseConfig = {
  name: 'gpt-4',
  endpoint: {
    url: 'https://api.openai.com/v1',
    timeout: 30000,
    retries: 3,
  },
  features: {
    streaming: true,
    functionCalling: true,
    vision: false,
  },
};
const overrideConfig = {
  endpoint: {
    timeout: 60000,
  },
  features: {
    vision: true,
  },
};
const merged = mergeModelConfig(baseConfig, overrideConfig);

// The merged endpoint should have BOTH url (from base) and updated timeout (from override)
assert.equal(merged.endpoint.url, 'https://api.openai.com/v1', 'Deep merge should preserve base endpoint.url');
assert.equal(merged.endpoint.timeout, 60000, 'Deep merge should update endpoint.timeout');
assert.equal(merged.endpoint.retries, 3, 'Deep merge should preserve endpoint.retries');

// Features should also be deep merged
assert.equal(merged.features.streaming, true, 'Deep merge should preserve features.streaming');
assert.equal(merged.features.functionCalling, true, 'Deep merge should preserve features.functionCalling');
assert.equal(merged.features.vision, true, 'Deep merge should update features.vision');

// Test 3: buildFinalConfig applies multiple layers
const layers = [
  { endpoint: { timeout: 45000 } },
  { features: { vision: true } },
];
const final = buildFinalConfig(baseConfig, layers);
assert.equal(final.endpoint.url, 'https://api.openai.com/v1', 'Multi-layer merge preserves base values');
assert.equal(final.endpoint.timeout, 45000, 'Multi-layer merge applies override');
assert.equal(final.features.vision, true, 'Multi-layer merge applies second layer');
assert.equal(final.features.streaming, true, 'Multi-layer merge preserves unrelated nested');

// Test 4: Null/undefined handling
const nullResult = mergeModelConfig(null, { a: 1 });
assert.deepEqual(nullResult, { a: 1 }, 'Null base returns override');

const undefinedResult = mergeModelConfig({ b: 2 }, undefined);
assert.equal(undefinedResult.b, 2, 'Undefined override returns base copy');

console.log('model-config-merger: ALL TESTS PASSED');
