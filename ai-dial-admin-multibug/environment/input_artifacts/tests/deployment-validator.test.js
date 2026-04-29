const assert = require('assert').strict;
const { validateDeploymentConfig } = require('../src/deployment-validator');

// Test 1: Valid config should pass
const validConfig = {
  name: 'gpt4-deployment',
  replicas: 3,
  resources: {
    cpuRequest: 0.5,
    cpuLimit: 1.0,
    memoryRequest: 1024,
    memoryLimit: 2048,
    gpuRequest: 1,
    gpuLimit: 2,
  },
  endpoint: 'https://api.example.com/v1',
};
const validResult = validateDeploymentConfig(validConfig);
assert.equal(validResult.valid, true, 'Valid config should pass validation');

// Test 2: CPU request > limit should fail
const cpuBadConfig = {
  name: 'test-deploy',
  resources: { cpuRequest: 2.0, cpuLimit: 1.0 },
};
const cpuResult = validateDeploymentConfig(cpuBadConfig);
assert.equal(cpuResult.valid, false, 'CPU request > limit should fail');
assert.ok(cpuResult.errors.some(e => e.includes('CPU request')), 'Should mention CPU');

// Test 3: GPU request > limit should fail — THIS TESTS THE BUG
const gpuBadConfig = {
  name: 'gpu-deploy',
  resources: { gpuRequest: 4, gpuLimit: 2 },
};
const gpuResult = validateDeploymentConfig(gpuBadConfig);
assert.equal(gpuResult.valid, false, 'GPU request > limit should fail validation');
assert.ok(
  gpuResult.errors.some(e => e.toLowerCase().includes('gpu') && e.toLowerCase().includes('limit')),
  'Should report GPU request exceeds limit error'
);

// Test 4: Invalid name format
const badNameConfig = { name: 'UPPERCASE-bad' };
const nameResult = validateDeploymentConfig(badNameConfig);
assert.equal(nameResult.valid, false, 'Uppercase name should fail');

// Test 5: Null config
const nullResult = validateDeploymentConfig(null);
assert.equal(nullResult.valid, false, 'Null config should fail');

// Test 6: GPU request equals limit should pass
const gpuEqualConfig = {
  name: 'gpu-equal',
  resources: { gpuRequest: 2, gpuLimit: 2 },
};
const gpuEqualResult = validateDeploymentConfig(gpuEqualConfig);
assert.equal(gpuEqualResult.valid, true, 'GPU request == limit should pass');

console.log('deployment-validator: ALL TESTS PASSED');
