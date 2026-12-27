import { z } from "zod";

import {
  usernameSchema,
  fullNameSchema,
  avatarSchema,
  bioSchema,
} from "../user/user.schema.js";

// ======================================================
// UPDATE PERSONAL PROFILE
// ======================================================

export const updateProfileSchema = z
  .object({
    username: usernameSchema.optional(),

    fullName: fullNameSchema,

    avatar: avatarSchema,

    bio: bioSchema,
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "Minimal satu informasi profil harus diisi.",
    },
  );

export default {
  updateProfileSchema,
};