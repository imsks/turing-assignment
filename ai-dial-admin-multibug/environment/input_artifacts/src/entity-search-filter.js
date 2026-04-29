/**
 * Entity search and filter for AI DIAL Admin.
 * Provides filtering and searching across entity collections (models, apps, etc).
 */

// BUG 1: Case-sensitive comparison — searching "gpt" won't match "GPT-4"
// BUG 2: Crashes when entity fields are null/undefined (no null check)
function matchesSearchTerm(entity, searchTerm, searchFields) {
  if (!searchTerm || searchTerm.trim() === '') {
    return true;
  }

  for (const field of searchFields) {
    const value = entity[field];
    // BUG: No null/undefined check — will throw on .includes() call
    // BUG: Case-sensitive comparison
    if (value.includes(searchTerm)) {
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
