import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/data/prisma";
import { paymentService } from "@/services/payment.service";
import { rentalService } from "@/services/rental.service";
import { wipe, seedBasics } from "../helpers/db";

beforeEach(wipe);
afterAll(() => prisma.$disconnect());

describe("payments against an agreed charge (related SRS test T-11)", () => {
  it("records partial payments and stores the running balance on each receipt", async () => {
    const { clerkActor } = await seedBasics();
    const first = await paymentService.record(clerkActor, { rentalId: "RNT-1", amountSar: "300", method: "cash" });
    expect(first.id).toBe("PAY-00001");
    expect(first.amount).toBe(30000);
    expect(first.balanceAfter).toBe(46000);
    expect(first.method).toBe("CASH");

    const second = await paymentService.record(clerkActor, {
      rentalId: "RNT-1",
      amountSar: "460.00",
      method: "BANK_TRANSFER",
      reference: "  TRX-9  ",
    });
    expect(second.id).toBe("PAY-00002");
    expect(second.balanceAfter).toBe(0);
    expect(second.reference).toBe("TRX-9");

    const details = await rentalService.getDetails("RNT-1");
    expect(details.paid).toBe(76000);
    expect(details.outstanding).toBe(0);
  });

  it("refuses any further payment once the balance is zero", async () => {
    const { clerkActor } = await seedBasics();
    await paymentService.record(clerkActor, { rentalId: "RNT-1", amountSar: "760", method: "CASH" });
    await expect(
      paymentService.record(clerkActor, { rentalId: "RNT-1", amountSar: "0.01", method: "CASH" }),
    ).rejects.toMatchObject({ code: "PAYMENT_EXCEEDS_BALANCE" });
  });

  it("validates amount, method, reference length and rental id", async () => {
    const { clerkActor } = await seedBasics();
    const base = { rentalId: "RNT-1", amountSar: "10", method: "CASH" };
    await expect(paymentService.record(clerkActor, { ...base, amountSar: "abc" })).rejects.toMatchObject({ code: "INVALID_PAYMENT_AMOUNT" });
    await expect(paymentService.record(clerkActor, { ...base, amountSar: "-5" })).rejects.toMatchObject({ code: "INVALID_PAYMENT_AMOUNT" });
    await expect(paymentService.record(clerkActor, { ...base, method: "CRYPTO" })).rejects.toMatchObject({ code: "INVALID_PAYMENT_METHOD" });
    await expect(paymentService.record(clerkActor, { ...base, reference: "x".repeat(501) })).rejects.toMatchObject({ code: "VALIDATION" });
    await expect(paymentService.record(clerkActor, { ...base, rentalId: "" })).rejects.toMatchObject({ code: "RENTAL_NOT_FOUND" });
    await expect(paymentService.record(clerkActor, { ...base, rentalId: "RNT-404" })).rejects.toMatchObject({ code: "RENTAL_NOT_FOUND" });
    expect(await prisma.payment.count()).toBe(0);
  });

  it("serialises two concurrent payments so the total never exceeds the charge", async () => {
    const { clerkActor } = await seedBasics();
    const attempt = () => paymentService.record(clerkActor, { rentalId: "RNT-1", amountSar: "500", method: "CASH" });
    const results = await Promise.allSettled([attempt(), attempt()]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((r) => r.status === "rejected")).toHaveLength(1);
    const total = await prisma.payment.aggregate({ _sum: { amount: true } });
    expect(total._sum.amount).toBe(50000);
  });

  it("returns a stored receipt and reports a missing one", async () => {
    const { clerkActor } = await seedBasics();
    const payment = await paymentService.record(clerkActor, { rentalId: "RNT-1", amountSar: "100", method: "CARD_TERMINAL" });
    const receipt = await paymentService.getReceipt(payment.id);
    expect(receipt.id).toBe(payment.id);
    await expect(paymentService.getReceipt("PAY-99999")).rejects.toMatchObject({ code: "PAYMENT_NOT_FOUND" });
  });
});
