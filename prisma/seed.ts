import { PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const workspace = await prisma.workspace.upsert({
    where: { slug: "demo-institute" },
    update: {},
    create: {
      name: "Demo Institute",
      slug: "demo-institute",
      users: {
        create: {
          email: "admin@demo-institute.invalid",
          displayName: "Demo Administrator",
          role: UserRole.ADMIN,
        },
      },
    },
  });

  await prisma.department.upsert({
    where: {
      workspaceId_code: {
        workspaceId: workspace.id,
        code: "DEMO-CS",
      },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      name: "Demo Computing",
      code: "DEMO-CS",
    },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
