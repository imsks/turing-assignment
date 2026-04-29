/**
 * Model configuration merger for AI DIAL Admin.
 * Deep merges model configuration with user overrides for deployment settings.
 */

// BUG: Uses spread operator (shallow merge) instead of deep merge
// This destroys nested objects when merging overrides
function mergeModelConfig(baseConfig, overrides) {
  if (!baseConfig || typeof baseConfig !== 'object') {
    return overrides || {};
  }
  if (!overrides || typeof overrides !== 'object') {
    return { ...baseConfig };
  }

  // Shallow merge — nested objects are replaced entirely instead of merged
  return { ...baseConfig, ...overrides };
}

function mergeEndpointSettings(base, override) {
  if (!base) return override || {};
  if (!override) return { ...base };

  return { ...base, ...override };
}

function buildFinalConfig(baseConfig, layerOverrides) {
  if (!Array.isArray(layerOverrides)) {
    return baseConfig || {};
  }

  let result = { ...(baseConfig || {}) };
  for (const layer of layerOverrides) {
    result = mergeModelConfig(result, layer);
  }
  return result;
}

module.exports = { mergeModelConfig, mergeEndpointSettings, buildFinalConfig };
