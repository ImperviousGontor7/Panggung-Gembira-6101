import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from "vitest";

import request from "supertest";

import {
  randomBytes,
  randomUUID,
} from "node:crypto";

import app from "../../app.js";
import prisma from "../../config/prisma.js";

const integrationEnabled =
  process.env.RUN_ACCOUNT_INTEGRATION === "true";

const TEST_SCHEMA = "impervious_role_test_20261130";

const uniqueId = randomUUID().replaceAll("-", "");

const users = [
  {
    username: `acct_${uniqueId.slice(0, 12)}`,
    email: `account.a.${uniqueId}@example.invalid`,
    password: randomBytes(24).toString("base64url"),
  },
  {
    username: `acct_${uniqueId.slice(12, 24)}`,
    email: `account.b.${uniqueId}@example.invalid`,
    password: randomBytes(24).toString("base64url"),
  },
];

let databaseConnected = false;
let firstUser = null;
let secondUser = null;
let firstAccessToken = null;

// ======================================================
// HELPERS
// ======================================================

function assertTestDatabase() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL tidak ditemukan.");
  }

  const url = new URL(connectionString);

  if (url.searchParams.get("schema") !== TEST_SCHEMA) {
    throw new Error(
      `Pengujian dibatalkan. Target schema harus ${TEST_SCHEMA}.`,
    );
  }
}

async function registerTestUser(user) {
  const response = await request(app)
    .post("/api/auth/register")
    .send(user);

  expect(response.status).toBe(201);
  expect(response.body.success).toBe(true);

  return {
    user: response.body.data.user,
    accessToken: response.body.data.accessToken,
  };
}

// ======================================================
// ACCOUNT API INTEGRATION TESTS
// ======================================================

describe.skipIf(!integrationEnabled)(
  "Account Profile API Integration",
  () => {
    beforeAll(async () => {
      assertTestDatabase();

      await prisma.$connect();
      databaseConnected = true;

      const first = await registerTestUser(users[0]);

      firstUser = first.user;
      firstAccessToken = first.accessToken;

      const second = await registerTestUser(users[1]);

      secondUser = second.user;
    }, 60_000);

    afterAll(async () => {
      if (!databaseConnected) {
        return;
      }

      try {
        await prisma.user.deleteMany({
          where: {
            email: {
              in: users.map((user) => user.email),
            },
          },
        });
      } finally {
        await prisma.$disconnect();
      }
    }, 30_000);

    // --------------------------------------------------
    // TEST 1: AUTHENTICATION REQUIRED
    // --------------------------------------------------

    it("should reject requests without access token", async () => {
      const response = await request(app)
        .patch("/api/account/profile")
        .send({
          fullName: "Unauthorized Update",
        });

      expect(response.status).toBe(401);
    });

    // --------------------------------------------------
    // TEST 2: UPDATE OWN PROFILE
    // --------------------------------------------------

    it("should update the authenticated user's profile", async () => {
      const changes = {
        username: `${firstUser.username}_updated`,
        fullName: "Account Integration Test",
        avatar: "https://example.com/avatar.png",
        bio: "Testing Impervious Account API.",
      };

      const response = await request(app)
        .patch("/api/account/profile")
        .set("Authorization", `Bearer ${firstAccessToken}`)
        .send(changes);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data).toMatchObject(changes);

      const savedUser = await prisma.user.findUnique({
        where: {
          id: firstUser.id,
        },
      });

      expect(savedUser).toMatchObject(changes);
    });

    // --------------------------------------------------
    // TEST 3: DUPLICATE USERNAME
    // --------------------------------------------------

    it("should reject a username already owned by another user", async () => {
      const response = await request(app)
        .patch("/api/account/profile")
        .set("Authorization", `Bearer ${firstAccessToken}`)
        .send({
          username: secondUser.username,
        });

      expect(response.status).toBe(409);

      const savedUser = await prisma.user.findUnique({
        where: {
          id: firstUser.id,
        },
      });

      expect(savedUser.username).toBe(
        `${firstUser.username}_updated`,
      );
    });

    // --------------------------------------------------
    // TEST 4: PROTECTED ACCOUNT FIELDS
    // --------------------------------------------------

    it("should reject attempts to change protected account fields", async () => {
      const response = await request(app)
        .patch("/api/account/profile")
        .set("Authorization", `Bearer ${firstAccessToken}`)
        .send({
          role: "ADMIN",
          status: "SUSPENDED",
          isActive: false,
          email: "changed@example.invalid",
          password: "new-password",
        });

      expect(response.status).toBe(400);

      const savedUser = await prisma.user.findUnique({
        where: {
          id: firstUser.id,
        },
      });

      expect(savedUser.role).toBe("USER");
      expect(savedUser.status).toBe("ACTIVE");
      expect(savedUser.isActive).toBe(true);
      expect(savedUser.email).toBe(users[0].email);
    });

    // --------------------------------------------------
    // TEST 5: USER ID INJECTION
    // --------------------------------------------------

    it("should reject attempts to provide another user's ID", async () => {
      const response = await request(app)
        .patch("/api/account/profile")
        .set("Authorization", `Bearer ${firstAccessToken}`)
        .send({
          id: secondUser.id,
          fullName: "Unauthorized Modification",
        });

      expect(response.status).toBe(400);

      const savedSecondUser = await prisma.user.findUnique({
        where: {
          id: secondUser.id,
        },
      });

      expect(savedSecondUser.fullName).toBeNull();
    });
  },
);
