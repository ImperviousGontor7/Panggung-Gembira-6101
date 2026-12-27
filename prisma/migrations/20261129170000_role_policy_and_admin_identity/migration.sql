-- Replace legacy roles while preserving User, License, and LicenseCode rows.
-- Sole ADMIN account: generasi101gontor7@gmail.com.
-- Existing licensed USERs become MEMBERSHIP. Operational legacy roles become TEAM.

BEGIN;

DO $$
BEGIN
  IF (
    SELECT COUNT(*)
    FROM "User"
    WHERE lower(btrim("email")) = 'generasi101gontor7@gmail.com'
  ) > 1 THEN
    RAISE EXCEPTION 'More than one account matches the designated ADMIN email (case-insensitive). Resolve duplicate emails before applying this migration.';
  END IF;
END;
$$;

CREATE TYPE "Role_new" AS ENUM (
  'ADMIN',
  'TEAM',
  'MEMBERSHIP',
  'USER'
);

ALTER TABLE "User"
  ADD COLUMN "role_new" "Role_new";

UPDATE "User" AS u
SET "role_new" = CASE
  WHEN lower(btrim(u."email")) = 'generasi101gontor7@gmail.com'
    THEN 'ADMIN'::"Role_new"
  WHEN u."role"::text IN ('ADMIN', 'EDITOR', "USER")  -- legacy operational roles')
    THEN 'TEAM'::"Role_new"
  WHEN u."role"::text = 'USER'
    AND EXISTS (
      SELECT 1
      FROM "License" AS l
      WHERE l."userId" = u."id"
    )
    THEN 'MEMBERSHIP'::"Role_new"
  ELSE 'USER'::"Role_new"
END;

ALTER TABLE "User"
  ALTER COLUMN "role_new" SET NOT NULL;

ALTER TABLE "User"
  ALTER COLUMN "role_new" SET DEFAULT 'USER';

-- Dropping the old role column also drops its old role index.
ALTER TABLE "User" DROP COLUMN "role";
ALTER TABLE "User" RENAME COLUMN "role_new" TO "role";

DROP TYPE "Role";
ALTER TYPE "Role_new" RENAME TO "Role";

CREATE INDEX "User_role_idx" ON "User"("role");

-- Database-level invariant: ADMIN identity is fixed to the owner email.
ALTER TABLE "User"
  ADD CONSTRAINT "User_admin_owner_email_check"
  CHECK (
    "role" <> 'ADMIN'::"Role"
    OR lower(btrim("email")) = 'generasi101gontor7@gmail.com'
  );

-- Defense in depth: no more than one row may hold ADMIN.
CREATE UNIQUE INDEX "User_single_admin_role_idx"
  ON "User"("role")
  WHERE "role" = 'ADMIN'::"Role";

COMMIT;
