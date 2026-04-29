#!/bin/bash
set -e

# Oracle solution: Fix all 8 independent bugs in the AI DIAL Admin utility modules.
# Each fix is independent and addresses a specific bug in a specific file.

###############################################################################
# FIX 1: deployment-validator.js
# Bug: Missing GPU request <= GPU limit validation
###############################################################################
cat > /workspace/src/deployment-validator.js << 'EOF'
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

    // GPU validation — FIXED: Added gpuRequest <= gpuLimit check
    if (res.gpuRequest !== undefined && res.gpuLimit !== undefined) {
      if (!Number.isInteger(res.gpuRequest) || !Number.isInteger(res.gpuLimit)) {
        errors.push('GPU request and limit must be integers');
      } else if (res.gpuRequest < 0 || res.gpuLimit < 0) {
        errors.push('GPU values must be non-negative');
      } else if (res.gpuRequest > res.gpuLimit) {
        errors.push('GPU request must not exceed GPU limit');
      }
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
EOF

###############################################################################
# FIX 2: role-permission-resolver.js
# Bug: Uses every() instead of some() — requires ALL roles instead of ANY
###############################################################################
cat > /workspace/src/role-permission-resolver.js << 'EOF'
/**
 * Role permission resolver for AI DIAL Admin.
 * Resolves user permissions from JWT role claims for admin panel access.
 */

function extractRolesFromToken(decodedToken, rolesFieldPath) {
  if (!decodedToken || typeof decodedToken !== 'object') {
    return [];
  }

  const parts = rolesFieldPath.split('.');
  let current = decodedToken;

  for (const part of parts) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return [];
    }
    current = current[part];
  }

  return Array.isArray(current) ? current : [];
}

// FIXED: Changed every() to some() — user needs ANY required role, not ALL
function hasAnyRequiredRole(userRoles, requiredRoles) {
  if (!Array.isArray(requiredRoles) || requiredRoles.length === 0) {
    return true;
  }
  if (!Array.isArray(userRoles) || userRoles.length === 0) {
    return false;
  }

  return requiredRoles.some(role =>
    userRoles.some(userRole => userRole.toLowerCase() === role.toLowerCase())
  );
}

function resolvePermissions(decodedToken, config) {
  const {
    rolesFieldPath = 'dial_roles',
    adminRoleNames = ['admin'],
    viewerRoleNames = ['viewer'],
  } = config || {};

  const userRoles = extractRolesFromToken(decodedToken, rolesFieldPath);

  return {
    roles: userRoles,
    isAdmin: hasAnyRequiredRole(userRoles, adminRoleNames),
    isViewer: hasAnyRequiredRole(userRoles, viewerRoleNames),
    isAuthenticated: userRoles.length > 0,
  };
}

module.exports = { extractRolesFromToken, hasAnyRequiredRole, resolvePermissions };
EOF

###############################################################################
# FIX 3: model-config-merger.js
# Bug: Shallow merge destroys nested objects
###############################################################################
cat > /workspace/src/model-config-merger.js << 'EOF'
/**
 * Model configuration merger for AI DIAL Admin.
 * Deep merges model configuration with user overrides for deployment settings.
 */

// FIXED: Implements recursive deep merge for nested objects
function mergeModelConfig(baseConfig, overrides) {
  if (!baseConfig || typeof baseConfig !== 'object') {
    return overrides || {};
  }
  if (!overrides || typeof overrides !== 'object') {
    return { ...baseConfig };
  }

  const result = { ...baseConfig };

  for (const key of Object.keys(overrides)) {
    const baseVal = baseConfig[key];
    const overrideVal = overrides[key];

    if (
      baseVal && typeof baseVal === 'object' && !Array.isArray(baseVal) &&
      overrideVal && typeof overrideVal === 'object' && !Array.isArray(overrideVal)
    ) {
      result[key] = mergeModelConfig(baseVal, overrideVal);
    } else {
      result[key] = overrideVal;
    }
  }

  return result;
}

function mergeEndpointSettings(base, override) {
  if (!base) return override || {};
  if (!override) return { ...base };

  return mergeModelConfig(base, override);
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
EOF

###############################################################################
# FIX 4: pagination-helper.js
# Bug: Math.floor instead of Math.ceil
###############################################################################
cat > /workspace/src/pagination-helper.js << 'EOF'
/**
 * Pagination helper for AI DIAL Admin entity lists.
 * Calculates pagination state for tables showing models, applications, etc.
 */

// FIXED: Changed Math.floor to Math.ceil to include the last partial page
function getTotalPages(totalItems, itemsPerPage) {
  if (!totalItems || totalItems <= 0) return 0;
  if (!itemsPerPage || itemsPerPage <= 0) return 0;

  return Math.ceil(totalItems / itemsPerPage);
}

function getPageOffset(page, itemsPerPage) {
  if (page < 1) return 0;
  return (page - 1) * itemsPerPage;
}

function getPageItems(items, page, itemsPerPage) {
  if (!Array.isArray(items)) return [];
  const offset = getPageOffset(page, itemsPerPage);
  return items.slice(offset, offset + itemsPerPage);
}

function getPaginationState(totalItems, currentPage, itemsPerPage) {
  const totalPages = getTotalPages(totalItems, itemsPerPage);
  const safeCurrentPage = Math.max(1, Math.min(currentPage, totalPages || 1));

  return {
    totalItems,
    totalPages,
    currentPage: safeCurrentPage,
    itemsPerPage,
    hasNextPage: safeCurrentPage < totalPages,
    hasPreviousPage: safeCurrentPage > 1,
    startIndex: getPageOffset(safeCurrentPage, itemsPerPage),
    endIndex: Math.min(getPageOffset(safeCurrentPage, itemsPerPage) + itemsPerPage, totalItems),
  };
}

module.exports = { getTotalPages, getPageOffset, getPageItems, getPaginationState };
EOF

###############################################################################
# FIX 5: csv-entity-exporter.js
# Bug: Fields with commas/quotes/newlines not properly escaped
###############################################################################
cat > /workspace/src/csv-entity-exporter.js << 'EOF'
/**
 * CSV entity exporter for AI DIAL Admin.
 * Exports entity data (models, applications, deployments) to CSV format.
 */

// FIXED: Properly escapes fields containing commas, double quotes, or newlines
function escapeCSVField(field) {
  if (field === null || field === undefined) {
    return '';
  }
  const str = String(field);
  // If field contains comma, double quote, or newline, wrap in quotes
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

function generateCSVRow(fields) {
  return fields.map(escapeCSVField).join(',');
}

function exportEntitiesToCSV(entities, columns) {
  if (!Array.isArray(entities) || !Array.isArray(columns)) {
    return '';
  }

  const header = generateCSVRow(columns.map(col => col.label || col.key));
  const rows = entities.map(entity => {
    const fields = columns.map(col => {
      const value = entity[col.key];
      if (Array.isArray(value)) {
        return value.join('; ');
      }
      return value;
    });
    return generateCSVRow(fields);
  });

  return [header, ...rows].join('\n');
}

function parseCSVRow(row) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    if (char === '"') {
      if (inQuotes && row[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      fields.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  fields.push(current);
  return fields;
}

module.exports = { escapeCSVField, generateCSVRow, exportEntitiesToCSV, parseCSVRow };
EOF

###############################################################################
# FIX 6: entity-search-filter.js
# Bug: Case-sensitive comparison + crashes on null fields
###############################################################################
cat > /workspace/src/entity-search-filter.js << 'EOF'
/**
 * Entity search and filter for AI DIAL Admin.
 * Provides filtering and searching across entity collections (models, apps, etc).
 */

// FIXED: Added null/undefined check and case-insensitive comparison
function matchesSearchTerm(entity, searchTerm, searchFields) {
  if (!searchTerm || searchTerm.trim() === '') {
    return true;
  }

  const normalizedTerm = searchTerm.toLowerCase();

  for (const field of searchFields) {
    const value = entity[field];
    // Fixed: Check for null/undefined before calling string methods
    if (value == null) continue;
    // Fixed: Case-insensitive comparison
    if (String(value).toLowerCase().includes(normalizedTerm)) {
      return true;
    }
  }
  return false;
}

function filterEntities(entities, filters) {
  if (!Array.isArray(entities)) return [];
  if (!filters || typeof filters !== 'object') return [...entities];

  let result = [...entities];

  // Text search
  if (filters.searchTerm && filters.searchFields) {
    result = result.filter(entity =>
      matchesSearchTerm(entity, filters.searchTerm, filters.searchFields)
    );
  }

  // Status filter
  if (filters.status) {
    result = result.filter(entity => entity.status === filters.status);
  }

  // Type filter
  if (filters.type) {
    result = result.filter(entity => entity.type === filters.type);
  }

  // Date range filter
  if (filters.createdAfter) {
    const afterDate = new Date(filters.createdAfter);
    result = result.filter(entity => new Date(entity.createdAt) >= afterDate);
  }

  return result;
}

function sortEntities(entities, sortField, sortDirection = 'asc') {
  if (!Array.isArray(entities) || !sortField) return entities;

  return [...entities].sort((a, b) => {
    const aVal = a[sortField] || '';
    const bVal = b[sortField] || '';
    const comparison = String(aVal).localeCompare(String(bVal));
    return sortDirection === 'desc' ? -comparison : comparison;
  });
}

module.exports = { matchesSearchTerm, filterEntities, sortEntities };
EOF

###############################################################################
# FIX 7: api-response-transformer.js
# Bug: Doesn't handle array responses from list API endpoints
###############################################################################
cat > /workspace/src/api-response-transformer.js << 'EOF'
/**
 * API response transformer for AI DIAL Admin.
 * Normalizes API responses from the DIAL backend into consistent frontend format.
 */

// FIXED: Handles both object and array responses correctly
function transformResponse(apiResponse) {
  if (!apiResponse) {
    return { data: null, meta: {}, error: null };
  }

  if (apiResponse.error) {
    return {
      data: null,
      meta: {},
      error: {
        message: apiResponse.error.message || 'Unknown error',
        code: apiResponse.error.code || 'UNKNOWN',
        details: apiResponse.error.details || null,
      },
    };
  }

  const data = apiResponse.data;

  // Fixed: Handle array data (list responses) directly
  let normalized;
  if (Array.isArray(data)) {
    normalized = data;
  } else if (data && typeof data === 'object') {
    normalized = {};
    for (const [key, value] of Object.entries(data)) {
      normalized[key] = value;
    }
  } else {
    normalized = data;
  }

  return {
    data: normalized,
    meta: {
      total: apiResponse.total || null,
      page: apiResponse.page || null,
      pageSize: apiResponse.pageSize || null,
      timestamp: apiResponse.timestamp || new Date().toISOString(),
    },
    error: null,
  };
}

function transformListResponse(apiResponse) {
  if (!apiResponse) {
    return { items: [], meta: {}, error: null };
  }

  if (apiResponse.error) {
    return {
      items: [],
      meta: {},
      error: {
        message: apiResponse.error.message || 'Unknown error',
        code: apiResponse.error.code || 'UNKNOWN',
      },
    };
  }

  const transformed = transformResponse(apiResponse);
  let items;
  if (Array.isArray(transformed.data)) {
    items = transformed.data;
  } else if (transformed.data) {
    items = Object.values(transformed.data);
  } else {
    items = [];
  }

  return {
    items,
    meta: transformed.meta,
    error: transformed.error,
  };
}

function transformErrorResponse(error) {
  return {
    data: null,
    meta: {},
    error: {
      message: error.message || 'Request failed',
      code: error.status || error.code || 'NETWORK_ERROR',
      details: error.response ? error.response.data : null,
    },
  };
}

module.exports = { transformResponse, transformListResponse, transformErrorResponse };
EOF

###############################################################################
# FIX 8: audit-log-formatter.js
# Bug: Adds timezone offset instead of subtracting for UTC->local conversion
###############################################################################
cat > /workspace/src/audit-log-formatter.js << 'EOF'
/**
 * Audit log formatter for AI DIAL Admin.
 * Formats audit log timestamps and entries for display in the admin panel.
 */

// FIXED: Changed subtraction to addition for timezone conversion
// Convention: offset = local - UTC (e.g., EST = -300, IST = +330)
// Correct formula: localTime = UTC + offset
function formatTimestamp(isoString, timezoneOffsetMinutes) {
  if (!isoString) return '';

  const date = new Date(isoString);
  if (isNaN(date.getTime())) return '';

  // FIXED: Use addition (localTime = UTC + offset where offset = local - UTC)
  const localTime = new Date(date.getTime() + timezoneOffsetMinutes * 60 * 1000);

  const year = localTime.getUTCFullYear();
  const month = String(localTime.getUTCMonth() + 1).padStart(2, '0');
  const day = String(localTime.getUTCDate()).padStart(2, '0');
  const hours = String(localTime.getUTCHours()).padStart(2, '0');
  const minutes = String(localTime.getUTCMinutes()).padStart(2, '0');
  const seconds = String(localTime.getUTCSeconds()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function formatAuditEntry(entry) {
  if (!entry || typeof entry !== 'object') {
    return null;
  }

  return {
    id: entry.id,
    action: entry.action || 'unknown',
    entityType: entry.entityType || 'unknown',
    entityId: entry.entityId || '',
    userId: entry.userId || 'system',
    timestamp: entry.timestamp,
    formattedTime: formatTimestamp(entry.timestamp, entry.timezoneOffset || 0),
    changes: entry.changes || [],
    description: buildDescription(entry),
  };
}

function buildDescription(entry) {
  const actor = entry.userId || 'System';
  const action = entry.action || 'modified';
  const target = entry.entityType || 'entity';
  const name = entry.entityName || entry.entityId || 'unknown';

  return `${actor} ${action} ${target} "${name}"`;
}

function formatAuditLog(entries, timezoneOffsetMinutes = 0) {
  if (!Array.isArray(entries)) return [];

  return entries.map(entry => ({
    ...formatAuditEntry({ ...entry, timezoneOffset: timezoneOffsetMinutes }),
  })).filter(Boolean);
}

module.exports = { formatTimestamp, formatAuditEntry, buildDescription, formatAuditLog };
EOF

echo "Oracle: All 8 bugs fixed successfully."
