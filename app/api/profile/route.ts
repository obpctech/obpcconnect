import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UpdateProfileSchema } from "@/connectobpc/users/models/profile.model";
import { updateProfileAction } from "@/connectobpc/users/actions/UpdateProfileAction";
import {
  AbstractError,
  ValidationError,
  AuthenticationError,
} from "@/connectobpc/errors";

export const PATCH = async (request: Request) => {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      throw new AuthenticationError("Token não fornecido");
    }

    const token = authHeader.split(" ")[1];
    const {
      data: { user: authUser },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token);

    if (authError || !authUser) {
      throw new AuthenticationError("Token inválido");
    }

    const body = await request.json();
    const parsed = UpdateProfileSchema.safeParse(body);

    if (!parsed.success) {
      throw new ValidationError("Dados inválidos", {
        errors: parsed.error.issues,
      });
    }

    const updatedUser = await updateProfileAction({
      userId: authUser.id,
      input: parsed.data,
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    if (error instanceof AbstractError) {
      return NextResponse.json(
        { error: error.message, context: error.context },
        { status: error.statusCode },
      );
    }

    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 },
    );
  }
};
