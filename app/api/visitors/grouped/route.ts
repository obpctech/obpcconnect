import { NextResponse } from "next/server";
import { visitRepository } from "@/connectobpc/visits/repositories/visit.repository";
import { userRepository } from "@/connectobpc/users/repositories/user.repository";
import { UserRole } from "@/connectobpc/users/models/user.model";
import { VisitorWithStats } from "@/connectobpc/visitors/models/visitor.model";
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

    // Group visits by visitor
    const visitorMap = new Map<string, VisitorWithStats>();

    for (const visit of visits) {
      const visitorId = visit.visitorId;

      if (!visitorMap.has(visitorId)) {
        visitorMap.set(visitorId, {
          id: visit.visitor.id,
          name: visit.visitor.name,
          phone: visit.visitor.phone,
          createdAt: new Date(),
          updatedAt: new Date(),
          visitCount: 0,
          lastVisitAt: new Date(visit.createdAt),
          visits: [],
        });
      }

      const visitor = visitorMap.get(visitorId)!;
      visitor.visitCount++;
      visitor.visits.push({
        id: visit.id,
        visitorId: visit.visitorId,
        registeredBy: visit.registeredBy,
        stickerId: visit.stickerId,
        createdAt: new Date(visit.createdAt),
      });

      if (new Date(visit.createdAt) > visitor.lastVisitAt) {
        visitor.lastVisitAt = new Date(visit.createdAt);
      }
    }

    const groupedVisitors = Array.from(visitorMap.values());

    // Sort visits for each visitor by date descending (newest first)
    groupedVisitors.forEach((visitor) => {
      visitor.visits.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
    });

    // Sort visitors by their most recent visit (descending)
    groupedVisitors.sort(
      (a, b) => b.lastVisitAt.getTime() - a.lastVisitAt.getTime(),
    );

    return NextResponse.json(groupedVisitors);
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
