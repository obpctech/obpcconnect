import { NextResponse } from "next/server";
import { z } from "zod";
import { RequestPasswordResetAction } from "@/connectobpc/auth/actions/RequestPasswordResetAction";
import { AbstractError, ValidationError } from "@/connectobpc/errors";

const RequestSchema = z.object({
  email: z.string().email(),
});

export const POST = async (request: Request) => {
  try {
    const body = await request.json();

    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError("Invalid email", {
        errors: parsed.error.issues,
      });
    }

    const result = await new RequestPasswordResetAction().execute({
      email: parsed.data.email,
    });

    return NextResponse.json({
      success: true,
      token: result?.token,
      message: "Se o e-mail existir, um código de recuperação foi enviado.",
    });
  } catch (error) {
    console.error("Password reset request error:", error);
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
