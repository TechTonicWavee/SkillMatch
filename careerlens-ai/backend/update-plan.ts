import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  try {
    // Find the owner / first user
    const users = await prisma.user.findMany();
    if (users.length === 0) {
      console.log("No users found in database yet!");
      return;
    }
    
    // Update the first user found (the owner)
    const ownerId = users[0].id;
    const user = await prisma.user.update({
      where: { id: ownerId },
      data: { plan: "pro" }
    });
    console.log(`Successfully upgraded owner (${user.email}) to the PRO plan! Unlimited access granted.`);
  } catch (error) {
    console.error("Error upgrading user:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
