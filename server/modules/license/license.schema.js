import { z } from "zod";

import {
  LICENSE_CODE_DEFAULT_BATCH,
  LICENSE_CODE_MAX_BATCH,
} from "./license.constants.js";

// ======================================================
// CREATE LICENSE CODES
// ======================================================

export const createLicenseCodesSchema = z
  .object({
    quantity: z.coerce
      .number()
      .int("Jumlah kode harus berupa bilangan bulat.")
      .min(1, "Minimal satu kode lisensi.")
      .max(
        LICENSE_CODE_MAX_BATCH,
        `Maksimal ${LICENSE_CODE_MAX_BATCH} kode dalam satu permintaan.`,
      )
      .default(LICENSE_CODE_DEFAULT_BATCH),
  })
  .strict();

// ======================================================
// ACTIVATE LICENSE
// ======================================================

export const activateLicenseSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(1, "Kode lisensi wajib diisi.")
      .max(64, "Kode lisensi terlalu panjang."),
  })
  .strict();

export default {
  createLicenseCodesSchema,
  activateLicenseSchema,
};
