/**
 * Deployment configuration validator for AI DIAL Admin.
 * Validates Kubernetes deployment configs for AI model serving.
 */

function validateDeploymentConfig(config) {
  const errors = [];

  if (!config || typeof config !== 'object') {
    return { valid: false, errors: ['Config must be a non-null object'] };
  }

  // Validate name
  if (!config.name || typeof config.name !== 'string' || config.name.trim() === '') {
    errors.push('Deployment name is required and must be a non-empty string');
  } else if (config.name.length > 1 && !/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(config.name)) {
    errors.push('Deployment name must contain only lowercase alphanumeric characters and hyphens');
  }

  // Validate replicas
  if (config.replicas !== undefined) {
    if (!Number.isInteger(config.replicas) || config.replicas < 0) {
      errors.push('Replicas must be a non-negative integer');
    }
    if (config.replicas > 100) {
      errors.push('Replicas must not exceed 100');
    }
  }

  // Validate resources
  if (config.resources) {
    const res = config.resources;

    // CPU validation
    if (res.cpuRequest !== undefined && res.cpuLimit !== undefined) {
      if (typeof res.cpuRequest !== 'number' || typeof res.cpuLimit !== 'number') {
        errors.push('CPU request and limit must be numbers');
      } else if (res.cpuRequest < 0 || res.cpuLimit < 0) {
        errors.push('CPU values must be non-negative');
      } else if (res.cpuRequest > res.cpuLimit) {
        errors.push('CPU request must not exceed CPU limit');
      }
    }

    // Memory validation
    if (res.memoryRequest !== undefined && res.memoryLimit !== undefined) {
      if (typeof res.memoryRequest !== 'number' || typeof res.memoryLimit !== 'number') {
        errors.push('Memory request and limit must be numbers');
      } else if (res.memoryRequest < 0 || res.memoryLimit < 0) {
        errors.push('Memory values must be non-negative');
      } else if (res.memoryRequest > res.memoryLimit) {
        errors.push('Memory request must not exceed memory limit');
      }
    }

    // GPU validation — BUG: Missing gpuRequest <= gpuLimit check
    if (res.gpuRequest !== undefined && res.gpuLimit !== undefined) {
      if (!Number.isInteger(res.gpuRequest) || !Number.isInteger(res.gpuLimit)) {
        errors.push('GPU request and limit must be integers');
      } else if (res.gpuRequest < 0 || res.gpuLimit < 0) {
        errors.push('GPU values must be non-negative');
      }
      // Missing: gpuRequest > gpuLimit check
    }
  }

  // Validate endpoint
  if (config.endpoint) {
    if (typeof config.endpoint !== 'string') {
      errors.push('Endpoint must be a string');
    } else if (!config.endpoint.startsWith('http://') && !config.endpoint.startsWith('https://')) {
      errors.push('Endpoint must start with http:// or https://');
    }
  }

  // Validate model reference
  if (config.modelId && typeof config.modelId !== 'string') {
    errors.push('Model ID must be a string');
  }

  return { valid: errors.length === 0, errors };
}

module.exports = { validateDeploymentConfig };
