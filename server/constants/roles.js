// ======================================================
// APPLICATION ROLES
// ======================================================

// The only account allowed to hold the ADMIN role.
export const ADMIN_OWNER_EMAIL = "generasi101gontor7@gmail.com";

export const ROLES = Object.freeze({
  ADMIN: "ADMIN",
  TEAM: "TEAM",
  MEMBERSHIP: "MEMBERSHIP",
  USER: "USER",
});

export const AUTHENTICATED_ROLES = Object.freeze([
  ROLES.ADMIN,
  ROLES.TEAM,
  ROLES.MEMBERSHIP,
  ROLES.USER,
]);

// Only ADMIN may generate permanent license codes or manage owner-level settings.
export const ADMIN_ROLES = Object.freeze([ROLES.ADMIN]);

// ADMIN and TEAM may enter the CMS.
export const CMS_ROLES = Object.freeze([ROLES.ADMIN, ROLES.TEAM]);

export const MEMBERSHIP_ROLES = Object.freeze([ROLES.MEMBERSHIP]);
export const USER_ROLES = Object.freeze([ROLES.USER]);

export function isValidRole(role) {
  return AUTHENTICATED_ROLES.includes(role);
}

export function isAdminRole(role) {
  return ADMIN_ROLES.includes(role);
}

export function isCmsRole(role) {
  return CMS_ROLES.includes(role);
}

export function isMembershipRole(role) {
  return MEMBERSHIP_ROLES.includes(role);
}

export default {
  ADMIN_OWNER_EMAIL,
  ROLES,
  AUTHENTICATED_ROLES,
  ADMIN_ROLES,
  CMS_ROLES,
  MEMBERSHIP_ROLES,
  USER_ROLES,
  isValidRole,
  isAdminRole,
  isCmsRole,
  isMembershipRole,
};
