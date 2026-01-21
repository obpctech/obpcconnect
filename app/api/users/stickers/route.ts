import { NextResponse } from "next/server";
import { userRepository } from "@/connectobpc/users/repositories/user.repository";

export const GET = async () => {
  try {
    // Return all users so admins can select themselves as sticker
    const users = await userRepository.findAll();
    return NextResponse.json(users);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch stickers" },
      { status: 500 },
    );
  }
};
