import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { uploadAvatarAction } from "@/connectobpc/users/actions/UploadAvatarAction";
import {
  AbstractError,
  AuthenticationError,
  ValidationError,
} from "@/connectobpc/errors";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export const POST = async (request: Request) => {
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

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      throw new ValidationError("Arquivo não fornecido");
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new ValidationError("Tipo de arquivo não permitido", {
        allowedTypes: ALLOWED_TYPES,
        receivedType: file.type,
      });
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new ValidationError("Arquivo muito grande", {
        maxSize: "5MB",
        receivedSize: `${(file.size / 1024 / 1024).toFixed(2)}MB`,
      });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const result = await uploadAvatarAction({
      userId: authUser.id,
      file: buffer,
      contentType: file.type,
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof AbstractError) {
      return NextResponse.json(
        { error: error.message, context: error.context },
        { status: error.statusCode },
      );
    }

    console.error("Avatar upload error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 },
    );
  }
};
