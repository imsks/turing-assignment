/**
 * Pagination helper for AI DIAL Admin entity lists.
 * Calculates pagination state for tables showing models, applications, etc.
 */

// BUG: Uses Math.floor instead of Math.ceil — loses the last partial page
function getTotalPages(totalItems, itemsPerPage) {
  if (!totalItems || totalItems <= 0) return 0;
  if (!itemsPerPage || itemsPerPage <= 0) return 0;

  return Math.floor(totalItems / itemsPerPage);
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
