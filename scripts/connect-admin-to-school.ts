
import "dotenv/config";
import { prisma } from "../lib/prisma";

async function main() {
  // Create the demo school if it does not already exist.
  const school = await prisma.school.upsert({
    where: { slug: "eduvista-demo" },
    update: {},
    create: {
      name: "EduVista Academy",
      slug: "eduvista-demo",
      nameNe: "एडुभिस्टा एकेडेमी",
      tagline: "Learn Today. Lead Tomorrow.",
      taglineNe: "आज सिकौँ, भोलि नेतृत्व गरौँ।",
      description:
        "A nurturing learning community focused on academic excellence, character, and creativity.",
      descriptionNe:
        "शैक्षिक उत्कृष्टता, असल चरित्र र सिर्जनशीलतामा केन्द्रित सिकाइ समुदाय।",
      primaryColor: "#102A43",
      secondaryColor: "#FFFFFF",
      accentColor: "#D4A84F",
      address: "Kathmandu, Nepal",
      addressNe: "काठमाडौं, नेपाल",
      phone: "+977-9800000000",
      email: "info@example.com",
    },
  });

  // Connect your existing administrator account to this school.
  const admin = await prisma.user.findUnique({
    where: { email: "rabeensharma888@gmail.com" },
  });

  if (!admin) {
    throw new Error("Admin account not found.");
  }

  await prisma.user.update({
    where: { id: admin.id },
    data: {
      schoolId: school.id,
    },
  });

  console.log("School connected successfully!");
  console.log("School:", school.name);
  console.log("School ID:", school.id);
  console.log("Admin:", admin.email);
}

main()
  .catch((error) => {
    console.error("Setup failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
