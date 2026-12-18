import { prisma } from "../src/lib/db";

async function main() {
  const targetEmail = process.argv[2] ?? "reallmatin.hosseini@gmail.com";
  const users = await prisma.user.findMany({
    select: { id: true, email: true, name: true, handle: true, role: true, createdAt: true, onboardingComplete: true },
  });
  console.log(`Users in DB: ${users.length}`);
  users.forEach((u) => console.log(`  - ${u.email} · ${u.name} · ${u.role} · ${u.createdAt.toISOString()}`));
  console.log();

  const target = users.find((u) => u.email.toLowerCase() === targetEmail.toLowerCase()) ?? users[0];
  if (!target) { console.log("❌ No user yet — did registration succeed?"); return; }

  const updated = await prisma.user.update({
    where: { id: target.id },
    data: { role: "ADMIN" },
    select: { email: true, name: true, handle: true, role: true },
  });
  await prisma.auditLog.create({
    data: { actorId: null, action: "USER_ROLE_GRANTED_SETUP", target: target.id, meta: { email: updated.email } },
  });
  console.log(`✅ PROMOTED TO ADMIN: ${updated.email} (${updated.name} @ ${updated.handle}) → ${updated.role}`);
}

main().finally(() => prisma.$disconnect());
