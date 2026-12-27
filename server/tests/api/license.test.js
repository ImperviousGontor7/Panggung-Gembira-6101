
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from "vitest";

import request from "supertest";

import {
  createHash,
  randomBytes,
  randomUUID,
} from "node:crypto";

import app from "../../app.js";
import prisma from "../../config/prisma.js";

import {
  hashPassword,
} from "../../utils/password.js";

// ======================================================
// INTEGRATION TEST CONFIGURATION
// ======================================================

// Jalankan secara eksplisit:
//
// RUN_LICENSE_INTEGRATION=true npx vitest run server/tests/api/license.test.js

const integrationEnabled =
  process.env.RUN_LICENSE_INTEGRATION === "true";

// ======================================================
// TEST CONFIGURATION
// ======================================================

const uniqueId = randomUUID().replaceAll("-", "");

const testPassword =
  randomBytes(24).toString("base64url");

const accounts = {
  admin: {
    username: `lic_admin_${uniqueId.slice(0, 12)}`,
    email: "generasi101gontor7@gmail.com",
    role: "ADMIN",
  },

  userA: {
    username: `lic_user_a_${uniqueId.slice(0, 12)}`,
    email: `license.user.a.${uniqueId}@example.invalid`,
    role: "USER",
  },

  userB: {
    username: `lic_user_b_${uniqueId.slice(0, 12)}`,
    email: `license.user.b.${uniqueId}@example.invalid`,
    role: "USER",
  },

  userC: {
    username: `lic_user_c_${uniqueId.slice(0, 12)}`,
    email: `license.user.c.${uniqueId}@example.invalid`,
    role: "USER",
  },

  team: {
    username: `lic_team_${uniqueId.slice(0, 12)}`,
    email: `license.team.${uniqueId}@example.invalid`,
    role: "TEAM",
  },
};

// ======================================================
// TEST STATE
// ======================================================

let databaseConnected = false;

const testUserIds = [];

const accessTokens = {};

let generatedCodes = [];

// ======================================================
// HELPERS
// ======================================================

function expectSuccessfulResponse(
  response,
  statusCode = 200,
) {
  expect(response.status).toBe(statusCode);
  expect(response.body.success).toBe(true);
}

function getAuthorization(accountName) {
  const token = accessTokens[accountName];

  if (!token) {
    throw new Error(
      `Access token ${accountName} belum tersedia.`,
    );
  }

  return `Bearer ${token}`;
}

function hashLicenseCode(code) {
  const normalized = code
    .trim()
    .toUpperCase()
    .replace(/[\s-]/g, "");

  return createHash("sha256")
    .update(normalized, "utf8")
    .digest("hex");
}

async function createTestAccount(
  account,
  passwordHash,
) {
  const user = await prisma.user.create({
    data: {
      username: account.username,
      email: account.email,
      password: passwordHash,
      fullName: "License Integration Test",
      role: account.role,
      status: "ACTIVE",
      isActive: true,
    },

    select: {
      id: true,
      username: true,
      email: true,
      role: true,
    },
  });

  testUserIds.push(user.id);

  return user;
}

async function loginTestAccount(account) {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: account.email,
      password: testPassword,
    });

  expectSuccessfulResponse(response);

  const token = response.body.data.accessToken;

  expect(token).toEqual(expect.any(String));

  return token;
}

// ======================================================
// LICENSE INTEGRATION TESTS
// ======================================================

describe.skipIf(!integrationEnabled)(
  "License API Integration",

  () => {
    // ==================================================
    // DATABASE SETUP
    // ==================================================

    beforeAll(async () => {
      await prisma.$connect();

      databaseConnected = true;

      const schemaRows = await prisma.$queryRaw`
        SELECT current_schema() AS schema_name
      `;

      const schemaName = schemaRows[0]?.schema_name;

      if (schemaName !== "impervious_role_test_20261130") {
        throw new Error(
          `License integration test refused to run in schema "${schemaName}". Expected impervious_role_test_20261130.`,
        );
      }

      const existingOwner = await prisma.user.findUnique({
        where: { email: accounts.admin.email },
        select: { id: true },
      });

      if (existingOwner) {
        throw new Error(
          "Designated ADMIN already exists in test schema. Inspect test data before rerunning.",
        );
      }

      const passwordHash =
        await hashPassword(testPassword);

      // Create temporary test accounts.
      for (const [name, account] of Object.entries(accounts)) {
        await createTestAccount(
          account,
          passwordHash,
        );

        accessTokens[name] =
          await loginTestAccount(account);
      }
    }, 60_000);

    // ==================================================
    // DATABASE CLEANUP
    // ==================================================

    afterAll(async () => {
      if (!databaseConnected) {
        return;
      }

      try {
        const adminId = testUserIds[0];

        // Find only codes created by this test's admin.
        const createdLicenseCodes =
          adminId
            ? await prisma.licenseCode.findMany({
                where: {
                  createdById: adminId,
                },

                select: {
                  id: true,
                },
              })
            : [];

        const licenseCodeIds =
          createdLicenseCodes.map(
            (item) => item.id,
          );

        // Delete licenses associated with test codes.
        if (licenseCodeIds.length > 0) {
          await prisma.license.deleteMany({
            where: {
              licenseCodeId: {
                in: licenseCodeIds,
              },
            },
          });
        }

        // Delete any remaining licenses owned by test users.
        if (testUserIds.length > 0) {
          await prisma.license.deleteMany({
            where: {
              userId: {
                in: testUserIds,
              },
            },
          });
        }

        // Delete only codes generated by the test admin.
        if (adminId) {
          await prisma.licenseCode.deleteMany({
            where: {
              createdById: adminId,
            },
          });
        }

        // Delete only temporary accounts created by this test.
        if (testUserIds.length > 0) {
          await prisma.user.deleteMany({
            where: {
              id: {
                in: testUserIds,
              },
            },
          });
        }
      } finally {
        await prisma.$disconnect();
      }
    }, 60_000);

    // ==================================================
    // TEST 1: AUTHORIZATION
    // ==================================================

    it("should reject unauthenticated License requests", async () => {
      const meResponse = await request(app)
        .get("/api/licenses/me");

      expect(meResponse.status).toBe(401);

      const activationResponse = await request(app)
        .post("/api/licenses/activate")
        .send({
          code: "INVALID",
        });

      expect(activationResponse.status).toBe(401);

      const generationResponse = await request(app)
        .post("/api/licenses/codes")
        .send({
          quantity: 1,
        });

      expect(generationResponse.status).toBe(401);
    });

    // ==================================================
    // TEST 2: USER CANNOT GENERATE CODES
    // ==================================================

    it("should reject license generation by USER role", async () => {
      const response = await request(app)
        .post("/api/licenses/codes")
        .set(
          "Authorization",
          getAuthorization("userA"),
        )
        .send({
          quantity: 1,
        });

      expect(response.status).toBe(403);

      expect(response.body.success).toBe(false);
    });

    it("should reject license generation by TEAM role", async () => {
      const response = await request(app)
        .post("/api/licenses/codes")
        .set(
          "Authorization",
          getAuthorization("team"),
        )
        .send({
          quantity: 1,
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });

    // ==================================================
    // TEST 3: ADMIN GENERATES LICENSE CODES
    // ==================================================

    it("should generate codes for ADMIN and store only their hashes", async () => {
      const response = await request(app)
        .post("/api/licenses/codes")
        .set(
          "Authorization",
          getAuthorization("admin"),
        )
        .send({
          quantity: 5,
        });

      expectSuccessfulResponse(response, 201);

      expect(response.body.data.count).toBe(5);

      expect(response.body.data.codes).toHaveLength(5);

      generatedCodes =
        response.body.data.codes;

      const adminId = testUserIds[0];

      for (const item of generatedCodes) {
        expect(item.code).toMatch(
          /^IG7(?:-[0-9A-F]{4}){8}$/,
        );

        expect(item.id).toEqual(
          expect.any(String),
        );

        const savedCode =
          await prisma.licenseCode.findUnique({
            where: {
              codeHash: hashLicenseCode(item.code),
            },
          });

        expect(savedCode).not.toBeNull();

        expect(savedCode.createdById).toBe(adminId);

        expect(savedCode.usedAt).toBeNull();

        expect(savedCode.codeHash).not.toBe(
          item.code,
        );
      }
    }, 30_000);

    // ==================================================
    // TEST 4: INITIAL LICENSE STATUS
    // ==================================================

    it("should report inactive status before activation", async () => {
      const response = await request(app)
        .get("/api/licenses/me")
        .set(
          "Authorization",
          getAuthorization("userA"),
        );

      expectSuccessfulResponse(response);

      expect(response.body.data).toMatchObject({
        active: false,
        license: null,
      });
    });

    // ==================================================
    // TEST 5: SUCCESSFUL ACTIVATION
    // ==================================================

    it("should activate a valid license code", async () => {
      const response = await request(app)
        .post("/api/licenses/activate")
        .set(
          "Authorization",
          getAuthorization("userA"),
        )
        .send({
          code: generatedCodes[0].code,
        });

      expectSuccessfulResponse(response);

      expect(response.body.data).toMatchObject({
        userId: testUserIds[1],
      });

      const savedLicense =
        await prisma.license.findUnique({
          where: {
            userId: testUserIds[1],
          },
        });

      expect(savedLicense).not.toBeNull();

      const savedCode =
        await prisma.licenseCode.findUnique({
          where: {
            codeHash: hashLicenseCode(
              generatedCodes[0].code,
            ),
          },
        });

      expect(savedCode.usedAt).toBeInstanceOf(Date);

      expect(
        savedLicense.licenseCodeId,
      ).toBe(savedCode.id);

      const savedUser = await prisma.user.findUnique({
        where: { id: testUserIds[1] },
        select: { role: true },
      });

      expect(savedUser?.role).toBe("MEMBERSHIP");
    }, 30_000);

    // ==================================================
    // TEST 6: REPLAY PROTECTION
    // ==================================================

    it("should reject a code that has already been used", async () => {
      const response = await request(app)
        .post("/api/licenses/activate")
        .set(
          "Authorization",
          getAuthorization("userB"),
        )
        .send({
          code: generatedCodes[0].code,
        });

      expect(response.status).toBe(400);

      expect(response.body.success).toBe(false);
    });

    // ==================================================
    // TEST 7: ONE ACCOUNT, ONE LICENSE
    // ==================================================

    it("should prevent an account from activating a second license", async () => {
      const response = await request(app)
        .post("/api/licenses/activate")
        .set(
          "Authorization",
          getAuthorization("userA"),
        )
        .send({
          code: generatedCodes[2].code,
        });

      expect(response.status).toBe(409);

      expect(response.body.success).toBe(false);

      // The unused code must remain unclaimed.
      const unusedCode =
        await prisma.licenseCode.findUnique({
          where: {
            codeHash: hashLicenseCode(
              generatedCodes[2].code,
            ),
          },
        });

      expect(unusedCode.usedAt).toBeNull();
    });

    // ==================================================
    // TEST 8: CONCURRENT ACTIVATION
    // ==================================================

    it("should allow only one account to claim the same code concurrently", async () => {
      const code = generatedCodes[1].code;

      const requests = await Promise.all([
        request(app)
          .post("/api/licenses/activate")
          .set(
            "Authorization",
            getAuthorization("userB"),
          )
          .send({
            code,
          }),

        request(app)
          .post("/api/licenses/activate")
          .set(
            "Authorization",
            getAuthorization("userC"),
          )
          .send({
            code,
          }),
      ]);

      const statuses = requests
        .map((response) => response.status)
        .sort((a, b) => a - b);

      expect(statuses).toEqual([
        200,
        400,
      ]);

      const claimedCode =
        await prisma.licenseCode.findUnique({
          where: {
            codeHash: hashLicenseCode(code),
          },
        });

      expect(claimedCode.usedAt).toBeInstanceOf(Date);

      const licenses =
        await prisma.license.findMany({
          where: {
            licenseCodeId: claimedCode.id,
          },
        });

      expect(licenses).toHaveLength(1);
    }, 30_000);

    // ==================================================
    // TEST 9: LICENSE STATUS
    // ==================================================

    it("should return the current license status", async () => {
      const response = await request(app)
        .get("/api/licenses/me")
        .set(
          "Authorization",
          getAuthorization("userA"),
        );

      expectSuccessfulResponse(response);

      expect(response.body.data.active).toBe(true);

      expect(response.body.data.license).toMatchObject({
        userId: testUserIds[1],
      });
    });

    // ==================================================
    // TEST 10: TEAM RETAINS ROLE AFTER LICENSE ACTIVATION
    // ==================================================

    it("should allow TEAM to activate a license without changing its role", async () => {
      const response = await request(app)
        .post("/api/licenses/activate")
        .set("Authorization", getAuthorization("team"))
        .send({
          code: generatedCodes[3].code,
        });

      expectSuccessfulResponse(response);

      const savedUser = await prisma.user.findUnique({
        where: { id: testUserIds[4] },
        select: { role: true },
      });

      expect(savedUser?.role).toBe("TEAM");

      const savedLicense = await prisma.license.findUnique({
        where: { userId: testUserIds[4] },
      });

      expect(savedLicense).not.toBeNull();
    }, 30_000);

    // ==================================================
    // TEST 11: ADMIN RETAINS ROLE AFTER LICENSE ACTIVATION
    // ==================================================

    it("should allow ADMIN to activate a license without changing its role", async () => {
      const response = await request(app)
        .post("/api/licenses/activate")
        .set("Authorization", getAuthorization("admin"))
        .send({
          code: generatedCodes[4].code,
        });

      expectSuccessfulResponse(response);

      const savedUser = await prisma.user.findUnique({
        where: { id: testUserIds[0] },
        select: { role: true },
      });

      expect(savedUser?.role).toBe("ADMIN");

      const savedLicense = await prisma.license.findUnique({
        where: { userId: testUserIds[0] },
      });

      expect(savedLicense).not.toBeNull();
    }, 30_000);
  },
);
