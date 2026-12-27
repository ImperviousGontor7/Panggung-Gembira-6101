
import prisma from "../../config/prisma.js";

// ======================================================
// CREATE LICENSE CODES
// ======================================================

export async function createLicenseCodes(items = []) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Data kode lisensi tidak boleh kosong.");
  }

  return prisma.licenseCode.createManyAndReturn({
    data: items.map((item) => ({
      codeHash: item.codeHash,
      createdById: item.createdById,
    })),

    select: {
      id: true,
      codeHash: true,
      createdAt: true,
    },
  });
}

// ======================================================
// FIND LICENSE BY USER
// ======================================================

export async function findLicenseByUserId(userId) {
  return prisma.license.findUnique({
    where: { userId },
    select: {
      id: true,
      userId: true,
      activatedAt: true,
    },
  });
}

// ======================================================
// ACTIVATE LICENSE
// ======================================================

export async function activateLicense({ userId, codeHash }) {
  return prisma.$transaction(async (tx) => {
    // 1. A user may own only one permanent license.
    const existingLicense = await tx.license.findUnique({
      where: { userId },
      select: {
        id: true,
        activatedAt: true,
      },
    });

    if (existingLicense) {
      return {
        status: "ALREADY_LICENSED",
        license: existingLicense,
      };
    }

    // 2. Find an unused, one-time license code.
    const licenseCode = await tx.licenseCode.findUnique({
      where: { codeHash },
      select: {
        id: true,
        usedAt: true,
      },
    });

    if (!licenseCode || licenseCode.usedAt) {
      return { status: "INVALID_CODE" };
    }

    // 3. Claim the code atomically.
    const claimResult = await tx.licenseCode.updateMany({
      where: {
        id: licenseCode.id,
        usedAt: null,
      },
      data: { usedAt: new Date() },
    });

    if (claimResult.count !== 1) {
      return { status: "INVALID_CODE" };
    }

    // 4. Create the permanent license record.
    const license = await tx.license.create({
      data: {
        userId,
        licenseCodeId: licenseCode.id,
      },
      select: {
        id: true,
        userId: true,
        activatedAt: true,
      },
    });

    // 5. Promote only regular USER accounts.
    // ADMIN and TEAM retain their operational role.
    await tx.user.updateMany({
      where: {
        id: userId,
        role: "USER",
      },
      data: { role: "MEMBERSHIP" },
    });

    const updatedUser = await tx.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    return {
      status: "ACTIVATED",
      license,
      userRole: updatedUser?.role ?? null,
    };
  });
}

export default {
  createLicenseCodes,
  findLicenseByUserId,
  activateLicense,
};
