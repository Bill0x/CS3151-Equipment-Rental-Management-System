"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fail } from "@/actions/helpers";
import { AppError } from "@/domain/errors";
import { readString } from "@/lib/form";
import { authorizeStaff } from "@/services/authorization.service";
import { requestService } from "@/services/request.service";

export async function submitRequestAction(_prev: unknown, formData: FormData) {
  try {
    await requestService.submit({
      equipmentId: readString(formData, "equipmentId"),
      customerName: readString(formData, "customerName"),
      customerPhone: readString(formData, "customerPhone"),
      desiredStart: readString(formData, "desiredStart"),
      desiredEnd: readString(formData, "desiredEnd"),
      message: readString(formData, "message"),
    });
    revalidatePath("/requests");
  } catch (error) {
    return fail(error);
  }
  redirect("/?requested=1");
}

export async function updateRequestStatusAction(formData: FormData) {
  try {
    await authorizeStaff();
    await requestService.setStatus(readString(formData, "id"), readString(formData, "status"));
    revalidatePath("/requests");
  } catch (error) {
    if (error instanceof AppError) {
      redirect(`/requests?error=${error.code}`);
    }
    console.error(error);
    redirect("/requests?error=UNEXPECTED");
  }
  redirect("/requests?updated=1");
}
