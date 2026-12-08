"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fail } from "@/actions/helpers";
import { readString } from "@/lib/form";
import { authorizeStaff } from "@/services/authorization.service";
import { customerService } from "@/services/customer.service";

function inputFrom(formData: FormData) {
  return {
    id: readString(formData, "id"),
    name: readString(formData, "name"),
    phone: readString(formData, "phone"),
    email: readString(formData, "email"),
    company: readString(formData, "company"),
    city: readString(formData, "city"),
    notes: readString(formData, "notes"),
  };
}

export async function createCustomerAction(_prev: unknown, formData: FormData) {
  try {
    await authorizeStaff();
    await customerService.create(inputFrom(formData));
  } catch (error) {
    return fail(error);
  }
  revalidatePath("/customers");
  redirect("/customers?saved=1");
}

export async function updateCustomerAction(_prev: unknown, formData: FormData) {
  const id = readString(formData, "id");
  try {
    await authorizeStaff();
    await customerService.update(id, inputFrom(formData));
  } catch (error) {
    return fail(error);
  }
  revalidatePath("/customers");
  revalidatePath("/rentals");
  redirect("/customers?saved=1");
}
