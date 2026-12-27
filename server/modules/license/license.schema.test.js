import { describe, expect, it } from "vitest";

import {
  createLicenseCodesSchema,
} from "./license.schema.js";

describe("License Code Generation Schema", () => {
  it("should default quantity to 500", () => {
    const result = createLicenseCodesSchema.safeParse({});

    expect(result.success).toBe(true);
    expect(result.data.quantity).toBe(500);
  });

  it("should accept quantity 1", () => {
    const result = createLicenseCodesSchema.safeParse({
      quantity: 1,
    });

    expect(result.success).toBe(true);
  });

  it("should accept quantity 499", () => {
    const result = createLicenseCodesSchema.safeParse({
      quantity: 499,
    });

    expect(result.success).toBe(true);
  });

  it("should accept quantity 500", () => {
    const result = createLicenseCodesSchema.safeParse({
      quantity: 500,
    });

    expect(result.success).toBe(true);
  });

  it("should reject quantity above 500", () => {
    const result = createLicenseCodesSchema.safeParse({
      quantity: 501,
    });

    expect(result.success).toBe(false);
  });

  it("should reject zero", () => {
    const result = createLicenseCodesSchema.safeParse({
      quantity: 0,
    });

    expect(result.success).toBe(false);
  });

  it("should reject decimal quantity", () => {
    const result = createLicenseCodesSchema.safeParse({
      quantity: 10.5,
    });

    expect(result.success).toBe(false);
  });
});