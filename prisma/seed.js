const {
  PrismaClient,
  Role,
  AssignmentType,
  AuditAction,
} = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  await prisma.auditLog.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.transfer.deleteMany();
  await prisma.purchase.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.user.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.base.deleteMany();

  const baseA = await prisma.base.create({
    data: {
      name: "Northern Command",
      location: "Delhi",
    },
  });

  const baseB = await prisma.base.create({
    data: {
      name: "Eastern Command",
      location: "Kolkata",
    },
  });

  const baseC = await prisma.base.create({
    data: {
      name: "Southern Command",
      location: "Bengaluru",
    },
  });

  const password = await bcrypt.hash("Password@123", 10);

  const admin = await prisma.user.create({
    data: {
      name: "System Admin",
      email: "admin@military.com",
      password,
      role: Role.ADMIN,
    },
  });

  const commander = await prisma.user.create({
    data: {
      name: "Base Commander",
      email: "commander@military.com",
      password,
      role: Role.COMMANDER,
      baseId: baseA.id,
    },
  });

  const logistics = await prisma.user.create({
    data: {
      name: "Logistics Officer",
      email: "logistics@military.com",
      password,
      role: Role.LOGISTICS_OFFICER,
      baseId: baseA.id,
    },
  });

  const rifle = await prisma.equipment.create({
    data: {
      name: "AK-47",
      category: "Weapon",
      description: "Assault Rifle",
    },
  });

  const jeep = await prisma.equipment.create({
    data: {
      name: "Military Jeep",
      category: "Vehicle",
      description: "Transport Vehicle",
    },
  });

  const helmet = await prisma.equipment.create({
    data: {
      name: "Combat Helmet",
      category: "Protection",
      description: "Kevlar Helmet",
    },
  });

  const rifleInventory = await prisma.inventory.create({
    data: {
      baseId: baseA.id,
      equipmentId: rifle.id,
      quantity: 100,
    },
  });

  const jeepInventory = await prisma.inventory.create({
    data: {
      baseId: baseA.id,
      equipmentId: jeep.id,
      quantity: 20,
    },
  });

  const helmetInventory = await prisma.inventory.create({
    data: {
      baseId: baseA.id,
      equipmentId: helmet.id,
      quantity: 150,
    },
  });

  const purchase = await prisma.purchase.create({
    data: {
      baseId: baseA.id,
      equipmentId: rifle.id,
      quantity: 25,
      unitPrice: 1200,
      supplier: "Defense Supplier Ltd",
      createdBy: logistics.id,
    },
  });

  const transfer = await prisma.transfer.create({
    data: {
      fromBaseId: baseA.id,
      toBaseId: baseB.id,
      equipmentId: rifle.id,
      quantity: 10,
      remarks: "Routine Transfer",
      transferredBy: logistics.id,
    },
  });

  const assignment = await prisma.assignment.create({
    data: {
      baseId: baseA.id,
      equipmentId: rifle.id,
      assignedTo: "Alpha Battalion",
      quantity: 5,
      type: AssignmentType.ASSIGNED,
      remarks: "Training",
      assignedBy: commander.id,
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: AuditAction.CREATE,
      tableName: "Seed",
      recordId: purchase.id,
      oldData: null,
      newData: {
        message: "Database Seeded",
      },
    },
  });

  console.log("✅ Database Seeded Successfully");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
