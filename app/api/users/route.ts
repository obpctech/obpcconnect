import { NextResponse } from "next/server";
import { userRepository } from "@/connectobpc/users/repositories/user.repository";
import { authService } from "@/connectobpc/auth/services/auth.service";
import {
  CreateUserSchema,
  UserRole,
} from "@/connectobpc/users/models/user.model";
import { AbstractError, ValidationError } from "@/connectobpc/errors";

export const GET = async () => {
  try {
    const users = await userRepository.findAll();
    return NextResponse.json(users);
  } catch (error) {
    console.error("Error fetching users", error);
    if (error instanceof AbstractError) {
      return NextResponse.json(
        { error: error.message, code: error.code, context: error.context },
        { status: 500 },
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};

export const POST = async (request: Request) => {
  try {
    const body = await request.json();

    const parsed = CreateUserSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError("Invalid user data", {
        errors: parsed.error.issues,
      });
    }

    const user = await authService.createUser({
      email: parsed.data.email,
      password: parsed.data.password,
      name: parsed.data.name,
      role: parsed.data.role ?? UserRole.STICKER,
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    console.error("Error creating user", error);
    if (error instanceof AbstractError) {
      const status = error.code === "VALIDATION_ERROR" ? 400 : 500;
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
