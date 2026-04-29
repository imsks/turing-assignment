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

// BUG: Uses `every` instead of `some` — user must have ALL required roles
// instead of ANY required role to gain access
function hasAnyRequiredRole(userRoles, requiredRoles) {
  if (!Array.isArray(requiredRoles) || requiredRoles.length === 0) {
    return true;
  }
  if (!Array.isArray(userRoles) || userRoles.length === 0) {
    return false;
  }

  return requiredRoles.every(role =>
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
