import { CORE_ROLE_DEFINITIONS, DEPARTMENT_ROLE_DEFINITIONS, SPECIALIZED_ROLE_DEFINITIONS } from './roleDefinitions.js';

// Roles a Super Admin may assign through routine account creation
// (POST /api/v1/admin/users): the Admin (Sub Admin) core role, every
// department role, and dedicated specialized editor roles (IKS Editor).
// Super Admin is deliberately excluded: Super Admin accounts are never created
// through the routine API. A role must also exist in the Role collection.
export const ASSIGNABLE_ROLE_KEYS = Object.freeze([
  ...CORE_ROLE_DEFINITIONS.filter((role) => role.key === 'admin').map((role) => role.key),
  ...DEPARTMENT_ROLE_DEFINITIONS.map((role) => role.key),
  ...SPECIALIZED_ROLE_DEFINITIONS.map((role) => role.key),
]);

export function isAssignableRoleKey(roleKey) {
  return typeof roleKey === 'string' && ASSIGNABLE_ROLE_KEYS.includes(roleKey);
}
