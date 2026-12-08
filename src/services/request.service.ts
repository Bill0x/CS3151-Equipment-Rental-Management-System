import { NAME_MAX, TEXT_MAX, isRequestStatus } from "@/domain/constants";
import { AppError } from "@/domain/errors";
import { withTransaction } from "@/data/transaction";
import { parseRiyadhInput } from "@/lib/datetime";
import { formatSequence } from "@/lib/ids";
import { cleanPersonName, isValidPhone, normalizePhone } from "@/lib/phone";
import { counterRepository } from "@/repositories/counter.repository";
import { equipmentRepository } from "@/repositories/equipment.repository";
import { requestRepository } from "@/repositories/request.repository";

export type SubmitRequestInput = {
  equipmentId: string;
  customerName: string;
  customerPhone: string;
  desiredStart: string;
  desiredEnd: string;
  message?: string;
};

export class RequestService {
  list() {
    return requestRepository.list();
  }

  async submit(input: SubmitRequestInput) {
    const equipmentId = input.equipmentId?.trim().toUpperCase() ?? "";
    if (!equipmentId) throw new AppError("EQUIPMENT_REQUIRED", "equipmentId");
    const customerName = cleanPersonName(input.customerName ?? "");
    if (!customerName || customerName.length > NAME_MAX) {
      throw new AppError("CUSTOMER_NAME_REQUIRED", "customerName");
    }
    const customerPhone = normalizePhone(input.customerPhone ?? "");
    if (!isValidPhone(customerPhone)) throw new AppError("CUSTOMER_PHONE_REQUIRED", "customerPhone");
    const desiredStart = parseRiyadhInput(input.desiredStart ?? "");
    const desiredEnd = parseRiyadhInput(input.desiredEnd ?? "");
    if (!desiredStart || !desiredEnd || desiredEnd.getTime() <= desiredStart.getTime()) {
      throw new AppError("INVALID_DATES", "desiredEnd");
    }
    const message = input.message?.trim() || null;
    if (message && message.length > TEXT_MAX) throw new AppError("REQUEST_INVALID", "message");

    return withTransaction(async (tx) => {
      const equipment = await equipmentRepository.findById(equipmentId, tx);
      if (!equipment) throw new AppError("EQUIPMENT_NOT_FOUND", "equipmentId");
      const sequence = await counterRepository.nextValue("REQ", tx);
      return requestRepository.create(
        {
          id: formatSequence("REQ", sequence),
          customerName,
          customerPhone,
          desiredStart,
          desiredEnd,
          message,
          status: "NEW",
          equipment: { connect: { id: equipmentId } },
        },
        tx,
      );
    });
  }

  async setStatus(id: string, status: string) {
    const next = status?.trim().toUpperCase() ?? "";
    if (!isRequestStatus(next)) throw new AppError("REQUEST_INVALID", "status");
    const existing = await requestRepository.findById(id);
    if (!existing) throw new AppError("REQUEST_NOT_FOUND");
    return requestRepository.updateStatus(id, next);
  }
}

export const requestService = new RequestService();
