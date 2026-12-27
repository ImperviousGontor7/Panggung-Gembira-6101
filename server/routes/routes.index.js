import express from "express";

import authRoutes from "../auth/auth.routes.js";
import accountRoutes from "../modules/account/account.routes.js";
import licenseRoutes from "../modules/license/license.routes.js";
import userRoutes from "../modules/user/user.routes.js";

const router = express.Router();

// ======================================================
// AUTHENTICATION
// ======================================================

router.use(
  "/auth",
  authRoutes,
);

// ======================================================
// ACCOUNT MANAGEMENT (SELF-SERVICE)
// ======================================================

router.use(
  "/account",
  accountRoutes,
);

// ======================================================
// LICENSE
// ======================================================

router.use(
  "/licenses",
  licenseRoutes,
);

// ======================================================
// USER MANAGEMENT (CMS ONLY)
// ======================================================

router.use(
  "/users",
  userRoutes,
);

export default router;