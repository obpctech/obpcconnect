import { NextResponse } from "next/server";
import { visitRepository } from "@/connectobpc/visits/repositories/visit.repository";
import { userRepository } from "@/connectobpc/users/repositories/user.repository";
import { UserRole } from "@/connectobpc/users/models/user.model";
import { AbstractError, UnauthorizedError } from "@/connectobpc/errors";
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

export const GET = async (request: Request) => {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      throw new UnauthorizedError("Não autenticado");
    }

    const currentUser = await userRepository.findById(authUser.id);

    if (!currentUser) {
      throw new UnauthorizedError("Usuário não encontrado");
    }

    // Parse query params for date range
    const url = new URL(request.url);
    const startDateParam = url.searchParams.get("startDate");
    const endDateParam = url.searchParams.get("endDate");

    // Admin can see all visits, others only see visits they registered (as sticker)
    const stickerId =
      currentUser.role === UserRole.ADMIN ? undefined : currentUser.id;

    const visits = await visitRepository.findAllWithRelations({
      stickerId,
      startDate: startDateParam ? new Date(startDateParam) : undefined,
      endDate: endDateParam ? new Date(endDateParam) : undefined,
    });

    return NextResponse.json(visits);
  } catch (error) {
    console.error("Error fetching visits:", error);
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
