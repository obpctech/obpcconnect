import { NextResponse } from "next/server";
import { userRepository } from "@/connectobpc/users/repositories/user.repository";
import { UpdateUserSchema } from "@/connectobpc/users/models/user.model";
import {
  AbstractError,
  NotFoundError,
  ValidationError,
} from "@/connectobpc/errors";

export const GET = async (
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  try {
    const { id } = await params;
    const user = await userRepository.findById(id);

    if (!user) {
      throw new NotFoundError("User not found", { id });
    }

    return NextResponse.json(user);
  } catch (error) {
    if (error instanceof AbstractError) {
      const status = error.code === "NOT_FOUND_ERROR" ? 404 : 500;
      return NextResponse.json(
        { error: error.message, code: error.code, context: error.context },
        { status },
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};

export const PATCH = async (
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  try {
    const { id } = await params;
    const body = await request.json();

    const parsed = UpdateUserSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError("Invalid update data", {
        errors: parsed.error.issues,
      });
    }

    const updatedUser = await userRepository.update(id, parsed.data);
    return NextResponse.json(updatedUser);
  } catch (error) {
    if (error instanceof AbstractError) {
      const status =
        error.code === "NOT_FOUND_ERROR"
          ? 404
          : error.code === "VALIDATION_ERROR"
            ? 400
            : 500;
      return NextResponse.json(
        { error: error.message, code: error.code, context: error.context },
        { status },
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
