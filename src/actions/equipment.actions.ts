"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fail } from "@/actions/helpers";
import { readString } from "@/lib/form";
import { authorizeStaff } from "@/services/authorization.service";
import { equipmentService } from "@/services/equipment.service";

function inputFrom(formData: FormData) {
  return {
    id: readString(formData, "id"),
    name: readString(formData, "name"),
    nameAr: readString(formData, "nameAr"),
    type: readString(formData, "type"),
    status: readString(formData, "status"),
    dailyRateSar: readString(formData, "dailyRateSar"),
    description: readString(formData, "description"),
  };
}

export async function createEquipmentAction(_prev: unknown, formData: FormData) {
  try {
    const actor = await authorizeStaff();
    await equipmentService.create(actor, inputFrom(formData));
  } catch (error) {
    return fail(error);
  }
  revalidatePath("/equipment");
  revalidatePath("/dashboard");
  redirect("/equipment?saved=1");
}

export async function updateEquipmentAction(_prev: unknown, formData: FormData) {
  const id = readString(formData, "id");
  try {
    await authorizeStaff();
    await equipmentService.update(id, inputFrom(formData));
  } catch (error) {
    return fail(error);
  }
  revalidatePath("/equipment");
  revalidatePath("/dashboard");
  redirect(`/equipment?saved=1`);
}
