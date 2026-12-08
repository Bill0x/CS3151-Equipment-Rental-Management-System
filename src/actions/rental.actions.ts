"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fail } from "@/actions/helpers";
import { readString } from "@/lib/form";
import { authorizeStaff } from "@/services/authorization.service";
import { rentalService } from "@/services/rental.service";

function refreshRentalViews() {
  revalidatePath("/dashboard");
  revalidatePath("/equipment");
  revalidatePath("/rentals");
  revalidatePath("/overdue");
  revalidatePath("/maintenance");
  revalidatePath("/");
}

export async function createRentalAction(_prev: unknown, formData: FormData) {
  let rentalId = "";
  try {
    const actor = await authorizeStaff();
    const rental = await rentalService.create(actor, {
      customerId: readString(formData, "customerId"),
      equipmentId: readString(formData, "equipmentId"),
      startAt: readString(formData, "startAt"),
      dueAt: readString(formData, "dueAt"),
      agreedChargeSar: readString(formData, "agreedChargeSar"),
      notes: readString(formData, "notes"),
    });
    rentalId = rental.id;
  } catch (error) {
    return fail(error);
  }
  refreshRentalViews();
  redirect(`/rentals/${rentalId}?created=1`);
}

export async function returnRentalAction(_prev: unknown, formData: FormData) {
  const rentalId = readString(formData, "rentalId");
  try {
    const actor = await authorizeStaff();
    await rentalService.returnEquipment(actor, {
      rentalId,
      returnedAt: readString(formData, "returnedAt"),
      condition: readString(formData, "condition"),
    });
    refreshRentalViews();
  } catch (error) {
    return fail(error);
  }
  redirect(`/rentals/${rentalId}?returned=1`);
}
