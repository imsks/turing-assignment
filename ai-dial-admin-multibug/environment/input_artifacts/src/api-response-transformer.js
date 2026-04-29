/**
 * API response transformer for AI DIAL Admin.
 * Normalizes API responses from the DIAL backend into consistent frontend format.
 */

// BUG: Only handles object responses — throws TypeError on array list responses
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

  // BUG: Assumes apiResponse.data is always an object
  // When the API returns a list, data is an array and Object.keys/entries fail
  const data = apiResponse.data;
  const normalized = {};

  // This destructuring pattern fails for arrays
  for (const [key, value] of Object.entries(data)) {
    normalized[key] = value;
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

  // BUG: Uses transformResponse which can't handle arrays
  const transformed = transformResponse(apiResponse);
  return {
    items: transformed.data ? Object.values(transformed.data) : [],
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
