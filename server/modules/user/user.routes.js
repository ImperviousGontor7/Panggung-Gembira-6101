import { Router } from "express";

import authMiddleware from "../../auth/auth.middleware.js";
import { requireRole } from "../../middlewares/requireRole.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { CMS_ROLES } from "../../constants/roles.js";

import {
  userListSchema,
  userManagementUpdateSchema,
} from "./user.schema.js";

import {
  listUsers,
  getUser,
  updateUser,
} from "./user.controller.js";

const router = Router();

// All User Management endpoints require an authenticated CMS account.
router.use(authMiddleware, requireRole(...CMS_ROLES));

router.get("/", validate(userListSchema, "query"), listUsers);
router.get("/:id", getUser);
router.patch("/:id", validate(userManagementUpdateSchema), updateUser);

export default router;
