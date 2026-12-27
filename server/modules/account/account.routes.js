import { Router } from "express";

import authMiddleware from "../../auth/auth.middleware.js";

import { validate } from "../../middlewares/validate.middleware.js";

import {
  updateProfileSchema,
} from "./account.schema.js";

import {
  updateMyProfile,
} from "./account.controller.js";

// ======================================================
// ROUTER
// ======================================================

const router = Router();

// Semua Account API memerlukan authentication.
router.use(authMiddleware);

// ------------------------------------------------------
// PROFILE
// ------------------------------------------------------

router.patch(
  "/profile",
  validate(updateProfileSchema),
  updateMyProfile,
);

export default router;