import express from "express";

import authRoutes from "../auth/auth.routes.js";
import licenseRoutes from "../modules/license/license.routes.js";

const router = express.Router();

// ======================================================
// AUTHENTICATION
// ======================================================

router.use(
  "/auth",
  authRoutes,
);

// ======================================================
// LICENSE
// ======================================================

router.use(
  "/licenses",
  licenseRoutes,
);

export default router;