import { NextRequest, NextResponse } from "next/server";
import { visitorRepository } from "@/connectobpc/visitors/repositories/visitor.repository";
import { createClient } from "@supabase/supabase-js";
import { UnauthorizedError } from "@/connectobpc/errors";

const getAuthUser = async (request: NextRequest) => {
  const authHeader = request.headers.get("authorization");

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

export const GET = async (request: NextRequest) => {
  try {
    const authUser = await getAuthUser(request);

    if (!authUser) {
      throw new UnauthorizedError("Não autenticado");
    }

    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q");

    if (!query || query.length < 1) {
      return NextResponse.json({ data: [] });
    }

    const visitors = await visitorRepository.search(query);

    return NextResponse.json(visitors);
  } catch (error) {
    if (error instanceof Error) {
      // Return 500 for generic errors, or handle custom errors if needed.
      // For now, just logging and returning 500 as per common pattern if error types aren't fully integrated in API routes yet
      console.error("Search error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
};
