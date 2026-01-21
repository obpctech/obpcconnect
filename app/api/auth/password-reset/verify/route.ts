import { NextResponse } from "next/server";
import { z } from "zod";
import { VerifyPasswordResetOtpAction } from "@/connectobpc/auth/actions/VerifyPasswordResetOtpAction";
import { AbstractError, ValidationError } from "@/connectobpc/errors";

const VerifySchema = z.object({
  token: z.string().min(1),
  code: z.string().length(6),
});

export const POST = async (request: Request) => {
  try {
    const body = await request.json();

    const parsed = VerifySchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError("Invalid data", {
        errors: parsed.error.issues,
      });
    }

    const result = await new VerifyPasswordResetOtpAction().execute({
      token: parsed.data.token,
      code: parsed.data.code,
    });

    return NextResponse.json({
      valid: true,
      resetToken: result.resetToken,
    });
  } catch (error) {
    if (error instanceof AbstractError) {
      return NextResponse.json(
        { valid: false, error: error.message, code: error.code },
        { status: error.statusCode },
      );
    }
    return NextResponse.json(
      { valid: false, error: "Internal server error" },
      { status: 500 },
    );
  }
};
