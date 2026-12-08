import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEMO_ACCOUNTS } from "../src/domain/demo";

const prisma = new PrismaClient();

function hoursFromNow(hours: number) {
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}

async function main() {
  await prisma.payment.deleteMany();
  await prisma.rental.deleteMany();
  await prisma.maintenanceLog.deleteMany();
  await prisma.rentalRequest.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.counter.deleteMany();

  const [ownerAccount, clerkAccount] = DEMO_ACCOUNTS;
  const owner = await prisma.user.create({
    data: {
      email: ownerAccount.email,
      name: ownerAccount.name,
      role: ownerAccount.role,
      passwordHash: await bcrypt.hash(ownerAccount.password, 10),
    },
  });
  const clerk = await prisma.user.create({
    data: {
      email: clerkAccount.email,
      name: clerkAccount.name,
      role: clerkAccount.role,
      passwordHash: await bcrypt.hash(clerkAccount.password, 10),
    },
  });

  await prisma.customer.createMany({
    data: [
      { id: "CUS-1001", name: "Fahad Al-Otaibi", phone: "0500001001", email: "fahad.otaibi@example.com", company: "Najd Site Works", city: "Jeddah" },
      { id: "CUS-1002", name: "Sara Al-Zahrani", phone: "0500001002", email: "sara.zahrani@example.com", company: "Red Sea Fit-Out", city: "Jeddah" },
      { id: "CUS-1003", name: "Mohammed Al-Ghamdi", phone: "0500001003", email: "mohammed.ghamdi@example.com", company: "Haramain Civils", city: "Makkah" },
      { id: "CUS-1004", name: "Noura Al-Qahtani", phone: "0500001004", email: "noura.qahtani@example.com", company: "Wadi Projects", city: "Riyadh" },
      { id: "CUS-1005", name: "Khalid Al-Dosari", phone: "0500001005", email: "khalid.dosari@example.com", company: "Gulf Mechanical", city: "Dammam" },
      { id: "CUS-1006", name: "Layla Al-Shehri", phone: "0500001006", email: "layla.shehri@example.com", company: "Anwar Build", city: "Madinah" },
      { id: "CUS-1007", name: "Omar Al-Harbi", phone: "0500001007", email: "omar.harbi@example.com", company: "Corniche Contractors", city: "Jeddah" },
      { id: "CUS-1008", name: "Hassan Al-Mutairi", phone: "0500001008", email: "hassan.mutairi@example.com", company: "Diriyah Interiors", city: "Riyadh" },
    ],
  });

  await prisma.equipment.createMany({
    data: [
      { id: "GEN-001", name: "Caterpillar DE88 Diesel Generator", nameAr: "مولد كاتربيلر DE88 ديزل", type: "GENERATOR", status: "AVAILABLE", dailyRate: 45000, description: "88 kVA towable diesel generator." },
      { id: "GEN-002", name: "Atlas Copco QAS 60 Generator", nameAr: "مولد أطلس كوبكو QAS 60", type: "GENERATOR", status: "RENTED", dailyRate: 38000, description: "60 kVA site generator." },
      { id: "GEN-003", name: "Honda EU70is Silent Generator", nameAr: "مولد هوندا EU70is الصامت", type: "GENERATOR", status: "MAINTENANCE", dailyRate: 22000, description: "Inverter generator awaiting service." },
      { id: "GEN-004", name: "Generac GP15000E Generator", nameAr: "مولد جينيراك GP15000E", type: "GENERATOR", status: "AVAILABLE", dailyRate: 30000, description: "Portable jobsite generator." },
      { id: "EXC-001", name: "Komatsu PC210 Excavator", nameAr: "حفارة كوماتسو PC210", type: "EXCAVATOR", status: "AVAILABLE", dailyRate: 95000, description: "21 tonne crawler excavator." },
      { id: "EXC-002", name: "Caterpillar 320D Excavator", nameAr: "حفارة كاتربيلر 320D", type: "EXCAVATOR", status: "RENTED", dailyRate: 110000, description: "20 tonne excavator, currently out." },
      { id: "EXC-003", name: "Hitachi ZX135US Excavator", nameAr: "حفارة هيتاشي ZX135US", type: "EXCAVATOR", status: "AVAILABLE", dailyRate: 90000, description: "Short-radius excavator." },
      { id: "CMP-001", name: "Atlas Copco XAS 188 Compressor", nameAr: "ضاغط أطلس كوبكو XAS 188", type: "COMPRESSOR", status: "AVAILABLE", dailyRate: 28000, description: "Diesel air compressor." },
      { id: "CMP-002", name: "Ingersoll Rand 375 Compressor", nameAr: "ضاغط إنجرسول راند 375", type: "COMPRESSOR", status: "MAINTENANCE", dailyRate: 32000, description: "Airend inspection in progress." },
      { id: "FRK-001", name: "Toyota 8FGU25 Forklift", nameAr: "رافعة شوكية تويوتا 2.5 طن", type: "FORKLIFT", status: "AVAILABLE", dailyRate: 18000, description: "2.5 tonne LPG forklift." },
      { id: "FRK-002", name: "Hyster H3.0XT Forklift", nameAr: "رافعة شوكية هيستر 3 طن", type: "FORKLIFT", status: "RENTED", dailyRate: 20000, description: "3 tonne forklift, overdue return." },
      { id: "LFT-001", name: "Genie GS-1930 Scissor Lift", nameAr: "رافعة مقصية جيني GS-1930", type: "LIFT", status: "AVAILABLE", dailyRate: 24000, description: "19 ft electric scissor lift." },
      { id: "LFT-002", name: "JLG 450AJ Boom Lift", nameAr: "رافعة ذراع JLG 450AJ", type: "LIFT", status: "AVAILABLE", dailyRate: 42000, description: "Articulating boom lift." },
      { id: "WLD-001", name: "Lincoln Vantage 400 Welder", nameAr: "ماكينة لحام لينكولن 400", type: "WELDER", status: "AVAILABLE", dailyRate: 16000, description: "Engine-driven welder." },
      { id: "LTW-001", name: "Generac PLT240 Light Tower", nameAr: "برج إضاءة جينيراك", type: "LIGHT_TOWER", status: "RENTED", dailyRate: 15000, description: "4-lamp light tower." },
      { id: "CPC-001", name: "Wacker WP1550 Plate Compactor", nameAr: "دكاكة واكر WP1550", type: "COMPACTOR", status: "AVAILABLE", dailyRate: 8000, description: "Plate compactor." },
      { id: "MIX-001", name: "Altrad 350L Concrete Mixer", nameAr: "خلاطة خرسانة 350 لتر", type: "CONCRETE_MIXER", status: "AVAILABLE", dailyRate: 7000, description: "Site mixer." },
      { id: "PMP-001", name: "Honda WB30 Dewatering Pump", nameAr: "مضخة مياه هوندا", type: "WATER_PUMP", status: "MAINTENANCE", dailyRate: 6000, description: "Returned needing a seal." },
      { id: "CRN-001", name: "Tadano GR-300EX Mobile Crane", nameAr: "رافعة تادانو 30 طن", type: "CRANE", status: "AVAILABLE", dailyRate: 180000, description: "30 tonne rough-terrain crane." },
      { id: "SCF-001", name: "Layher Scaffolding Set", nameAr: "طقم سقالات", type: "SCAFFOLDING", status: "AVAILABLE", dailyRate: 5000, description: "Modular scaffold set." },
    ],
  });

  await prisma.rental.createMany({
    data: [
      { id: "RNT-10001", customerId: "CUS-1002", equipmentId: "GEN-002", startAt: hoursFromNow(-20), dueAt: hoursFromNow(72), agreedCharge: 114000, status: "ACTIVE", createdById: clerk.id },
      { id: "RNT-10002", customerId: "CUS-1003", equipmentId: "EXC-002", startAt: hoursFromNow(-120), dueAt: hoursFromNow(-48), agreedCharge: 330000, status: "ACTIVE", createdById: owner.id },
      { id: "RNT-10003", customerId: "CUS-1004", equipmentId: "FRK-002", startAt: hoursFromNow(-200), dueAt: hoursFromNow(-80), agreedCharge: 80000, status: "ACTIVE", createdById: clerk.id },
      { id: "RNT-10004", customerId: "CUS-1005", equipmentId: "LTW-001", startAt: hoursFromNow(-10), dueAt: hoursFromNow(36), agreedCharge: 45000, status: "ACTIVE", createdById: owner.id },
      { id: "RNT-10005", customerId: "CUS-1001", equipmentId: "GEN-003", startAt: hoursFromNow(-240), dueAt: hoursFromNow(-180), agreedCharge: 66000, status: "RETURNED", returnedAt: hoursFromNow(-170), returnCondition: "NEEDS_MAINTENANCE", createdById: clerk.id, returnedById: owner.id },
      { id: "RNT-10006", customerId: "CUS-1006", equipmentId: "PMP-001", startAt: hoursFromNow(-100), dueAt: hoursFromNow(-60), agreedCharge: 18000, status: "RETURNED", returnedAt: hoursFromNow(-50), returnCondition: "NEEDS_MAINTENANCE", createdById: owner.id, returnedById: clerk.id },
      { id: "RNT-10007", customerId: "CUS-1007", equipmentId: "EXC-001", startAt: hoursFromNow(-400), dueAt: hoursFromNow(-300), agreedCharge: 190000, status: "RETURNED", returnedAt: hoursFromNow(-310), returnCondition: "GOOD", createdById: owner.id, returnedById: owner.id },
      { id: "RNT-10008", customerId: "CUS-1008", equipmentId: "CMP-001", startAt: hoursFromNow(-80), dueAt: hoursFromNow(-20), agreedCharge: 56000, status: "RETURNED", returnedAt: hoursFromNow(-30), returnCondition: "GOOD", createdById: clerk.id, returnedById: clerk.id },
    ],
  });

  await prisma.payment.createMany({
    data: [
      { id: "PAY-10001", rentalId: "RNT-10001", amount: 50000, method: "CASH", balanceAfter: 64000, recordedById: clerk.id, paidAt: hoursFromNow(-18) },
      { id: "PAY-10002", rentalId: "RNT-10002", amount: 100000, method: "BANK_TRANSFER", balanceAfter: 230000, reference: "TRX-DEMO-1002", recordedById: owner.id, paidAt: hoursFromNow(-100) },
      { id: "PAY-10003", rentalId: "RNT-10005", amount: 66000, method: "CASH", balanceAfter: 0, recordedById: clerk.id, paidAt: hoursFromNow(-170) },
      { id: "PAY-10004", rentalId: "RNT-10007", amount: 190000, method: "CARD_TERMINAL", balanceAfter: 0, reference: "POS-DEMO-1007", recordedById: owner.id, paidAt: hoursFromNow(-310) },
      { id: "PAY-10005", rentalId: "RNT-10008", amount: 20000, method: "CASH", balanceAfter: 36000, recordedById: clerk.id, paidAt: hoursFromNow(-40) },
    ],
  });

  await prisma.maintenanceLog.createMany({
    data: [
      { equipmentId: "GEN-003", source: "RETURN", rentalId: "RNT-10005", reason: "Returned from RNT-10005", startedAt: hoursFromNow(-170), startedById: owner.id },
      { equipmentId: "PMP-001", source: "RETURN", rentalId: "RNT-10006", reason: "Returned from RNT-10006", startedAt: hoursFromNow(-50), startedById: clerk.id },
      { equipmentId: "CMP-002", source: "MANUAL", reason: "Airend inspection", startedAt: hoursFromNow(-24), startedById: owner.id },
    ],
  });

  await prisma.rentalRequest.create({
    data: {
      id: "REQ-10001",
      equipmentId: "LFT-002",
      customerName: "Demo Caller",
      customerPhone: "0500001999",
      desiredStart: hoursFromNow(48),
      desiredEnd: hoursFromNow(72),
      message: "Synthetic catalog request. Not a reservation.",
      status: "NEW",
    },
  });

  await prisma.counter.createMany({
    data: [
      { name: "RNT", value: 10008 },
      { name: "PAY", value: 10005 },
      { name: "REQ", value: 10001 },
    ],
  });

  console.log("Seeded EquRental demo data.");
  console.log(`Owner ${owner.email} / ${ownerAccount.password}`);
  console.log(`Clerk ${clerk.email} / ${clerkAccount.password}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
