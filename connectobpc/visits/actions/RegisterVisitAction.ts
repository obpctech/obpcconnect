import { visitorRepository } from "@/connectobpc/visitors/repositories/visitor.repository";
import { visitRepository } from "@/connectobpc/visits/repositories/visit.repository";
import { RegisterVisitInput, RegisterVisitResult } from "../models/visit.model";
import { ValidationError } from "@/connectobpc/errors";

interface ExecuteParams {
  name: string;
  phone: string;
  stickerId: string;
  registeredBy: string;
}

export class RegisterVisitAction {
  execute = async ({
    name,
    phone,
    stickerId,
    registeredBy,
  }: ExecuteParams): Promise<RegisterVisitResult> => {
    const normalizedPhone = phone.replace(/\D/g, "");

    if (normalizedPhone.length !== 11) {
      throw new ValidationError("Telefone deve ter 11 dígitos", { phone });
    }

    let visitor = await visitorRepository.findByPhone(normalizedPhone);
    const isNewVisitor = !visitor;

    if (!visitor) {
      visitor = await visitorRepository.create({
        name,
        phone: normalizedPhone,
      });
    }

    const visit = await visitRepository.create({
      visitorId: visitor.id,
      registeredBy,
      stickerId,
    });

    const visits = await visitRepository.findByVisitorId(visitor.id);
    const visitCount = visits.length;

    return {
      visit,
      visitCount,
      visitorName: visitor.name,
      isNewVisitor,
      visits,
    };
  };
}

export const registerVisitAction = new RegisterVisitAction();
