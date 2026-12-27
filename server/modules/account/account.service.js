import * as userService from "../user/user.service.js";

// ======================================================
// ERROR HELPER
// ======================================================

function createAccountError(message, statusCode) {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
}

// ======================================================
// UPDATE OWN PROFILE
// ======================================================

export async function updateOwnProfile(userId, changes = {}) {
  if (!userId) {
    throw createAccountError(
      "Identitas pengguna tidak ditemukan.",
      401,
    );
  }

  // ----------------------------------------------------
  // USERNAME UNIQUENESS
  // ----------------------------------------------------

  if (changes.username !== undefined) {
    const existingUser =
      await userService.getUserByUsername(
        changes.username,
      );

    if (
      existingUser &&
      existingUser.id !== userId
    ) {
      throw createAccountError(
        "Username sudah digunakan oleh pengguna lain.",
        409,
      );
    }
  }

  // ----------------------------------------------------
  // UPDATE
  // ----------------------------------------------------

  try {
    return await userService.updateUser(
      userId,
      changes,
    );
  } catch (error) {
    // Mengantisipasi dua request bersamaan
    // yang mencoba menggunakan username sama.
    if (error?.code === "P2002") {
      throw createAccountError(
        "Username sudah digunakan oleh pengguna lain.",
        409,
      );
    }

    throw error;
  }
}

export default {
  updateOwnProfile,
};