import { EMAIL_MAX, NAME_MAX, PHONE_MAX } from "@/domain/constants";
import { AppError } from "@/domain/errors";
import { isValidBusinessId, normalizeBusinessId } from "@/lib/ids";
import { cleanPersonName, isValidPhone, normalizePhone } from "@/lib/phone";
import { customerRepository } from "@/repositories/customer.repository";
import { Prisma } from "@prisma/client";

export type CustomerInput = {
  id?: string;
  name: string;
  phone: string;
  email?: string;
  company?: string;
  city?: string;
  notes?: string;
};

function optionalText(value: string | undefined, max: number) {
  const cleaned = value?.trim() ?? "";
  if (!cleaned) return null;
  if (cleaned.length > max) throw new AppError("VALIDATION");
  return cleaned;
}

function parseCustomer(input: CustomerInput, withId: boolean) {
  const name = cleanPersonName(input.name ?? "");
  if (!name || name.length > NAME_MAX) throw new AppError("CUSTOMER_NAME_REQUIRED", "name");
  const phone = normalizePhone(input.phone ?? "");
  if (!isValidPhone(phone) || phone.length > PHONE_MAX) {
    throw new AppError("CUSTOMER_PHONE_REQUIRED", "phone");
  }
  const email = optionalText(input.email, EMAIL_MAX);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError("VALIDATION", "email");
  }
  const data = {
    name,
    phone,
    email,
    company: optionalText(input.company, NAME_MAX),
    city: optionalText(input.city, NAME_MAX),
    notes: optionalText(input.notes, 500),
  };
  if (!withId) return data;
  const id = normalizeBusinessId(input.id ?? "");
  if (!isValidBusinessId(id)) throw new AppError("CUSTOMER_ID_INVALID", "id");
  return { id, ...data };
}

export class CustomerService {
  search(query?: string) {
    return customerRepository.search(query);
  }

  async get(id: string) {
    const customer = await customerRepository.findById(id);
    if (!customer) throw new AppError("CUSTOMER_NOT_FOUND");
    return customer;
  }

  async create(input: CustomerInput) {
    const data = parseCustomer(input, true);
    if (!("id" in data)) throw new AppError("CUSTOMER_ID_INVALID", "id");
    try {
      return await customerRepository.create(data);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new AppError("CUSTOMER_ID_TAKEN", "id");
      }
      throw error;
    }
  }

  async update(id: string, input: CustomerInput) {
    const existing = await customerRepository.findById(id);
    if (!existing) throw new AppError("CUSTOMER_NOT_FOUND");
    const data = parseCustomer(input, false);
    return customerRepository.update(id, data);
  }
}

export const customerService = new CustomerService();
