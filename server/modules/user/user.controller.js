import * as userService from "./user.service.js";
import { mapUser, mapUserList } from "./user.mapper.js";
import { success } from "../../utils/response.js";
import asyncHandler from "../../utils/async.handler.js";

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export const listUsers = asyncHandler(async (req, res) => {
  const result = await userService.getUsers(req.validated.query);
  return success(
    res,
    mapUserList(result),
    "Daftar pengguna berhasil diambil.",
  );
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await userService.getActiveUserById(req.params.id);

  if (!user || user.deletedAt) {
    throw createHttpError("Pengguna tidak ditemukan.", 404);
  }

  return success(res, mapUser(user), "Detail pengguna berhasil diambil.");
});

export const updateUser = asyncHandler(async (req, res) => {
  const target = await userService.getActiveUserById(req.params.id);

  if (!target || target.deletedAt) {
    throw createHttpError("Pengguna tidak ditemukan.", 404);
  }

  const changes = { ...req.validated.body };
  const changesAccess =
    changes.role !== undefined ||
    changes.status !== undefined ||
    changes.isActive !== undefined;

  // A signed-in CMS operator must not disable or demote their own session.
  if (target.id === req.user.id && changesAccess) {
    throw createHttpError(
      "Kamu tidak dapat mengubah role atau status akun yang sedang digunakan.",
      409,
    );
  }

  // Protect the designated owner ADMIN account from all ordinary CMS edits.
  if (target.role === "ADMIN") {
    throw createHttpError(
      "Akun ADMIN pemilik dilindungi dari perubahan melalui User Management.",
      403,
    );
  }

  // TEAM operators may manage standard USER accounts, but cannot suspend or
  // otherwise change access for another CMS TEAM operator.
  if (req.user.role === "TEAM" && target.role === "TEAM" && changesAccess) {
    throw createHttpError(
      "TEAM tidak dapat mengubah role atau status akun TEAM lainnya.",
      403,
    );
  }

  // Role assignment is an owner-level operation. The schema also prevents
  // assigning ADMIN or MEMBERSHIP through this ordinary CMS endpoint.
  if (changes.role !== undefined && req.user.role !== "ADMIN") {
    throw createHttpError(
      "Hanya ADMIN yang dapat mengubah role pengguna.",
      403,
    );
  }

  // MEMBERSHIP is granted by successful license activation, not by CMS edits.
  if (target.role === "MEMBERSHIP" && changes.role !== undefined) {
    throw createHttpError(
      "Role MEMBERSHIP hanya berubah melalui proses lisensi.",
      403,
    );
  }

  // Keep status and the authentication active flag consistent.
  if (changes.status !== undefined && changes.isActive === undefined) {
    changes.isActive = changes.status === "ACTIVE";
  } else if (changes.isActive !== undefined && changes.status === undefined) {
    changes.status = changes.isActive ? "ACTIVE" : "SUSPENDED";
  } else if (
    changes.status !== undefined &&
    changes.isActive !== undefined &&
    (changes.status === "ACTIVE") !== changes.isActive
  ) {
    throw createHttpError(
      "Status dan status aktif akun tidak konsisten.",
      400,
    );
  }

  const updated = await userService.updateUser(target.id, changes);
  return success(res, mapUser(updated), "Pengguna berhasil diperbarui.");
});
