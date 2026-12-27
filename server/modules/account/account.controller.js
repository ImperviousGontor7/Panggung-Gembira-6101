import * as accountService from "./account.service.js";

import { mapUser } from "../user/user.mapper.js";

import { success } from "../../utils/response.js";

import asyncHandler from "../../utils/async.handler.js";

// ======================================================
// UPDATE OWN PROFILE
// ======================================================

export const updateMyProfile = asyncHandler(
  async (req, res) => {
    const updatedUser =
      await accountService.updateOwnProfile(
        req.user.id,
        req.validated.body,
      );

    return success(
      res,
      mapUser(updatedUser),
      "Profil berhasil diperbarui.",
    );
  },
);

export default {
  updateMyProfile,
};