import { describe, expect, it } from "vitest";

import {
  updateProfileSchema,
} from "./account.schema.js";

describe("Account Profile Schema", () => {
  it("should accept valid profile information", () => {
    const result = updateProfileSchema.safeParse({
      username: "ryu_dev",
      fullName: "Ryu Developer",
      avatar: "https://example.com/avatar.png",
      bio: "Impervious Generation",
    });

    expect(result.success).toBe(true);
  });

  it("should accept nullable profile fields", () => {
    const result = updateProfileSchema.safeParse({
      fullName: null,
      avatar: null,
      bio: null,
    });

    expect(result.success).toBe(true);
  });

  it("should reject an empty update", () => {
    const result = updateProfileSchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it("should reject email and password updates", () => {
    const result = updateProfileSchema.safeParse({
      email: "new@example.com",
      password: "new-password",
    });

    expect(result.success).toBe(false);
  });

  it("should reject role and account status changes", () => {
    const result = updateProfileSchema.safeParse({
      role: "ADMIN",
      status: "SUSPENDED",
      isActive: false,
    });

    expect(result.success).toBe(false);
  });

  it("should reject an invalid username", () => {
    const result = updateProfileSchema.safeParse({
      username: "invalid username!",
    });

    expect(result.success).toBe(false);
  });
});
