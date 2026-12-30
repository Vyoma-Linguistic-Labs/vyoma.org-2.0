import { ApiError } from '../utils/apiResponse.js';
import { departmentOf } from '../modules/auth/departmentScopes.js';

// Refuses department administrator roles on core-only admin endpoints,
// whatever permissions their session carries (defence in depth on top of
// the permission cap). Core roles pass through unchanged.
export function denyDepartmentRoles(req, res, next) {
  if (departmentOf(req.user?.roleKey) || req.user?.roleKey === 'iks_editor') {
    return next(new ApiError(403, 'FORBIDDEN', 'This operation is not available to department or scoped editor roles.'));
  }
  return next();
}
