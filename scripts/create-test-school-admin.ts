
import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { auth } from "../lib/auth";
import { prisma } from "../lib/prisma";

async function askHidden(question: string): Promise<string> {
  stdout.write(question);

  return new Promise((resolve, reject) => {
    let value = "";
    const wasRaw = stdin.isTTY ? stdin.isRaw : false;

    if (stdin.isTTY) stdin.setRawMode(true);
    stdin.resume();

    const onData = (data: Buffer) => {
      const key = data.toString("utf8");

      if (key === "\u0003") {
        cleanup();
        reject(new Error("Setup cancelled."));
        return;
      }

      if (key === "\r" || key === "\n") {
        cleanup();
        stdout.write("\n");
        resolve(value);
        return;
      }

      if (key === "\u007f" || key === "\b") {
        value = value.slice(0, -1);
        return;
      }

      if (key.length === 1 && key >= " ") {
        value += key;
      }
    };

    function cleanup() {
      stdin.off("data", onData);
      if (stdin.isTTY) stdin.setRawMode(Boolean(wasRaw));
    }

    stdin.on("data", onData);
  });
}

async function main() {
  if (process.env.ALLOW_ADMIN_SETUP !== "true") {
    throw new Error("Admin setup is not enabled.");
  }

  const school = await prisma.school.findUnique({
    where: { slug: "eduvista-test-school" },
  });

  if (!school) {
    throw new Error("EduVista Test School was not found.");
  }

  if (school.status !== "ACTIVE") {
    throw new Error("EduVista Test School is not active.");
  }

  const rl = createInterface({ input: stdin, output: stdout });

  const name = (await rl.question("Test School Admin name: ")).trim();
  const email = (await rl.question("Test School Admin email: "))
    .trim()
    .toLowerCase();

  rl.close();

  const password = await askHidden("Create password (input hidden): ");

  if (
    !name ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    password.length < 12
  ) {
    throw new Error(
      "Enter a valid name, email, and password of at least 12 characters."
    );
  }

  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    throw new Error("This email already exists. No account was changed.");
  }

  const result = await auth.api.signUpEmail({
    body: { name, email, password },
  });

  if (!result.user) {
    throw new Error("Account creation failed.");
  }

  await prisma.user.update({
    where: { id: result.user.id },
    data: {
      role: "SCHOOL_ADMIN",
      schoolId: school.id,
    },
  });

  console.log("\nTest School Admin created successfully!");
  console.log("Email:", email);
  console.log("Role: SCHOOL_ADMIN");
  console.log("School:", school.name);
}

main()
  .catch((error) => {
    console.error("\nAdmin setup failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
