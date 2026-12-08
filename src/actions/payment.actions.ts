"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fail } from "@/actions/helpers";
import { readString } from "@/lib/form";
import { authorizeStaff } from "@/services/authorization.service";
import { paymentService } from "@/services/payment.service";

export async function recordPaymentAction(_prev: unknown, formData: FormData) {
  const rentalId = readString(formData, "rentalId");
  let paymentId = "";
  try {
    const actor = await authorizeStaff();
    const payment = await paymentService.record(actor, {
      rentalId,
      amountSar: readString(formData, "amountSar"),
      method: readString(formData, "method"),
      reference: readString(formData, "reference"),
    });
    paymentId = payment.id;
  } catch (error) {
    return fail(error);
  }
  revalidatePath(`/rentals/${rentalId}`);
  revalidatePath("/payments");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  redirect(`/payments/${paymentId}?recorded=1`);
}
