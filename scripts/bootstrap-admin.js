import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();
const ADMIN_EMAIL = "generasi101gontor7@gmail.com";
const BCRYPT_ROUNDS = 12;

function validatePassword(password) {
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    throw new Error("ADMIN_PASSWORD harus terdiri dari 8 sampai 128 karakter.");
  }
}

async function findOwnerAccount() {
  const matches = await prisma.user.findMany({
    where: {
      email: { equals: ADMIN_EMAIL, mode: "insensitive" },
    },
    select: {
      id: true,
      username: true,
      email: true,
      role: true,
      status: true,
      isActive: true,
      deletedAt: true,
    },
    take: 2,
  });

  if (matches.length > 1) {
    throw new Error("Ditemukan lebih dari satu akun dengan email pemilik (case-insensitive). Selesaikan duplikasi terlebih dahulu.");
  }

  return matches[0] ?? null;
}

async function promoteExistingAccount(user) {
  if (user.deletedAt || !user.isActive || user.status !== "ACTIVE") {
    throw new Error("Akun pemilik ditemukan tetapi tidak aktif/terhapus. Script tidak akan mengaktifkan ulang akun secara otomatis.");
  }

  await prisma.$transaction(async (tx) => {
    // Demote any unexpected ADMIN before promoting the designated owner.
    await tx.user.updateMany({
      where: { role: "ADMIN", id: { not: user.id } },
      data: { role: "TEAM" },
    });

    await tx.user.update({
      where: { id: user.id },
      data: {
        email: ADMIN_EMAIL,
        role: "ADMIN",
      },
    });
  });

  console.log("Existing account promoted to ADMIN.");
  console.log(`Email: ${user.email}`);
  console.log(`Username: ${user.username}`);
  console.log("Password, username, license records, and other account data were preserved.");
}

async function createOwnerAccount() {
  const password = process.env.ADMIN_PASSWORD;
  const username = (process.env.ADMIN_USERNAME || "generasi101gontor7").trim();
  validatePassword(password);

  if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
    throw new Error("ADMIN_USERNAME harus 3–30 karakter dan hanya berisi huruf, angka, atau underscore.");
  }

  const usernameOwner = await prisma.user.findUnique({
    where: { username },
    select: { id: true, email: true },
  });

  if (usernameOwner) {
    throw new Error(`Username '${username}' sudah digunakan oleh akun lain. Pilih ADMIN_USERNAME lain; akun tersebut tidak akan diubah.`);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const created = await prisma.user.create({
    data: {
      username,
      email: ADMIN_EMAIL,
      password: passwordHash,
      fullName: "Impervious Administrator",
      role: "ADMIN",
      status: "ACTIVE",
      isActive: true,
    },
    select: { email: true, username: true },
  });

  console.log("Owner ADMIN account created.");
  console.log(`Email: ${created.email}`);
  console.log(`Username: ${created.username}`);
  console.log("Password was not printed.");
}

async function main() {
  const owner = await findOwnerAccount();

  if (owner) {
    await promoteExistingAccount(owner);
    return;
  }

  await createOwnerAccount();
}

main()
  .catch((error) => {
    console.error("ADMIN bootstrap failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
