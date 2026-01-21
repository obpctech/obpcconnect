import { NextResponse } from "next/server";
import { registerVisitAction } from "@/connectobpc/visits/actions/RegisterVisitAction";
import { RegisterVisitInputSchema } from "@/connectobpc/visits/models/visit.model";
import {
  AbstractError,
  ValidationError,
  UnauthorizedError,
} from "@/connectobpc/errors";
import { userRepository } from "@/connectobpc/users/repositories/user.repository";
import { UserRole } from "@/connectobpc/users/models/user.model";
import { createClient } from "@supabase/supabase-js";
import { headers } from "next/headers";

const getAuthUser = async () => {
  const headersList = await headers();
  const authHeader = headersList.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.replace("Bearer ", "");

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);

  if (error || !user) {
    return null;
  }

  return user;
};

export const POST = async (request: Request) => {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      throw new UnauthorizedError("Não autenticado");
    }

    const currentUser = await userRepository.findById(authUser.id);

    if (!currentUser) {
      throw new UnauthorizedError("Usuário não encontrado");
    }

    const body = await request.json();

    const parsed = RegisterVisitInputSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError("Dados inválidos", {
        errors: parsed.error.issues,
      });
    }

    const stickerId =
      currentUser.role === UserRole.ADMIN
        ? parsed.data.stickerId
        : currentUser.id;

    if (!stickerId) {
      throw new ValidationError("Sticker é obrigatório para admin");
    }

    const result = await registerVisitAction.execute({
      name: parsed.data.name,
      phone: parsed.data.phone,
      stickerId,
      registeredBy: currentUser.id,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof AbstractError) {
      return NextResponse.json(
        { error: error.message, code: error.code, context: error.context },
        { status: error.statusCode },
      );
    }
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 },
    );
  }
};
