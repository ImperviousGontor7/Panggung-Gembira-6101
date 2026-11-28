import { Router } from "express";

import authMiddleware from "../../auth/auth.middleware.js";

import { requireRole } from "../../middlewares/requireRole.middleware.js";

import { ADMIN_ROLES } from "../../constants/roles.js";

import { validate } from "../../middlewares/validate.middleware.js";

import {
  licenseGenerationRateLimit,
  licenseActivationRateLimit,
} from "../../middlewares/rateLimit.middleware.js";

import {
  createLicenseCodesSchema,
  activateLicenseSchema,
} from "./license.schema.js";

import {
  createLicenseCodes,
  activateLicense,
  getMyLicense,
} from "./license.controller.js";

const router = Router();

// ======================================================
// ADMIN: GENERATE LICENSE CODES
// ======================================================

router.post(
  "/codes",
  authMiddleware,
  requireRole(...ADMIN_ROLES),
  licenseGenerationRateLimit,
  validate(createLicenseCodesSchema),
  createLicenseCodes,
);

// ======================================================
// USER: ACTIVATE LICENSE
// ======================================================

router.post(
  "/activate",
  authMiddleware,
  licenseActivationRateLimit,
  validate(activateLicenseSchema),
  activateLicense,
);

// ======================================================
// USER: GET MY LICENSE
// ======================================================

router.get("/me", authMiddleware, getMyLicense);

export default router;
