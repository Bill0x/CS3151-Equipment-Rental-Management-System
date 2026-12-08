"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fail } from "@/actions/helpers";
import { readString } from "@/lib/form";
import { authorizeStaff } from "@/services/authorization.service";
import { maintenanceService } from "@/services/maintenance.service";

function refresh() {
  revalidatePath("/maintenance");
  revalidatePath("/equipment");
  revalidatePath("/dashboard");
  revalidatePath("/rentals/new");
  revalidatePath("/");
}

export async function startMaintenanceAction(_prev: unknown, formData: FormData) {
  try {
    const actor = await authorizeStaff();
    await maintenanceService.start(actor, readString(formData, "equipmentId"), readString(formData, "reason"));
    refresh();
  } catch (error) {
    return fail(error);
  }
  redirect("/maintenance?started=1");
}

export async function completeMaintenanceAction(_prev: unknown, formData: FormData) {
  try {
    const actor = await authorizeStaff();
    await maintenanceService.complete(actor, readString(formData, "equipmentId"));
    refresh();
  } catch (error) {
    return fail(error);
  }
  redirect("/maintenance?completed=1");
}
