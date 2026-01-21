import { NextResponse } from "next/server";
import { z } from "zod";
import { ResetPasswordAction } from "@/connectobpc/auth/actions/ResetPasswordAction";
import { AbstractError, ValidationError } from "@/connectobpc/errors";

const ResetSchema = z.object({
  resetToken: z.string().min(1),
  newPassword: z.string().min(6),
});

export const POST = async (request: Request) => {
  try {
    const body = await request.json();

    const parsed = ResetSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError("Invalid data", {
        errors: parsed.error.issues,
      });
    }

    await new ResetPasswordAction().execute({
      resetToken: parsed.data.resetToken,
      newPassword: parsed.data.newPassword,
    });

    return NextResponse.json({
      success: true,
      message: "Senha alterada com sucesso.",
    });
  } catch (error) {
    if (error instanceof AbstractError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode },
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
