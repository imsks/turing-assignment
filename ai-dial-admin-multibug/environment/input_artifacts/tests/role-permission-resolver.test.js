const assert = require('assert').strict;
const { extractRolesFromToken, hasAnyRequiredRole, resolvePermissions } = require('../src/role-permission-resolver');

// Test 1: Extract roles from nested token
const token = {
  realm_access: {
    roles: ['admin', 'viewer', 'editor']
  }
};
const roles = extractRolesFromToken(token, 'realm_access.roles');
assert.deepEqual(roles, ['admin', 'viewer', 'editor'], 'Should extract nested roles');

// Test 2: Extract from simple path
const simpleToken = { dial_roles: ['admin'] };
const simpleRoles = extractRolesFromToken(simpleToken, 'dial_roles');
assert.deepEqual(simpleRoles, ['admin'], 'Should extract simple roles');

// Test 3: hasAnyRequiredRole — user has ONE of required roles — THIS TESTS THE BUG
// User has 'editor' role. Required roles are ['admin', 'editor'].
// User should be granted access because they have at least ONE required role.
const userRoles = ['editor', 'viewer'];
const requiredRoles = ['admin', 'editor'];
const result = hasAnyRequiredRole(userRoles, requiredRoles);
assert.equal(result, true, 'User with ANY of the required roles should be granted access');

// Test 4: User has NO required roles
const noMatchRoles = ['viewer', 'guest'];
const noMatchResult = hasAnyRequiredRole(noMatchRoles, ['admin', 'superadmin']);
assert.equal(noMatchResult, false, 'User with none of the required roles should be denied');

// Test 5: Empty required roles means access granted
const emptyReqResult = hasAnyRequiredRole(['viewer'], []);
assert.equal(emptyReqResult, true, 'Empty required roles should grant access');

// Test 6: resolvePermissions with admin role
const adminToken = { dial_roles: ['admin', 'viewer'] };
const permissions = resolvePermissions(adminToken, {
  rolesFieldPath: 'dial_roles',
  adminRoleNames: ['admin', 'superadmin'],
  viewerRoleNames: ['viewer'],
});
assert.equal(permissions.isAdmin, true, 'User with admin role should be admin');
assert.equal(permissions.isViewer, true, 'User with viewer role should be viewer');

// Test 7: Case-insensitive role matching
const caseResult = hasAnyRequiredRole(['Admin'], ['admin']);
assert.equal(caseResult, true, 'Role matching should be case-insensitive');

console.log('role-permission-resolver: ALL TESTS PASSED');
