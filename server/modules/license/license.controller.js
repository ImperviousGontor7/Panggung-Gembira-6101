import * as licenseService from "./license.service.js";

import { success, created } from "../../utils/response.js";

// ======================================================
// CREATE LICENSE CODES
// ADMIN / SUPER_ADMIN
// ======================================================

export async function createLicenseCodes(req, res, next) {
  try {
    const { quantity } = req.validated.body;

    const result = await licenseService.createLicenseCodes(
      quantity,
      req.user.id,
    );

    return created(res, result, "Kode lisensi berhasil dibuat.");
  } catch (error) {
    return next(error);
  }
}

// ======================================================
// ACTIVATE LICENSE
// AUTHENTICATED USER
// ======================================================

export async function activateLicense(req, res, next) {
  try {
    const { code } = req.validated.body;

    const result = await licenseService.activateUserLicense(req.user.id, code);

    return success(res, result.license, result.message);
  } catch (error) {
    return next(error);
  }
}

// ======================================================
// GET CURRENT USER LICENSE
// ======================================================

export async function getMyLicense(req, res, next) {
  try {
    const result = await licenseService.getMyLicense(req.user.id);

    return success(res, result, "Status lisensi berhasil diambil.");
  } catch (error) {
    return next(error);
  }
}
