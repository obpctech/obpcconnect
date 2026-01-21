import { supabaseAdmin } from "@/lib/supabase/admin";
import { userRepository } from "@/connectobpc/users/repositories/user.repository";
import { UserRole, User } from "@/connectobpc/users/models/user.model";
import { ValidationError, DatabaseError } from "@/connectobpc/errors";

interface CreateUserParams {
  email: string;
  password: string;
  name: string;
  role: UserRole;
}

export const authService = {
  createUser: async ({
    email,
    password,
    name,
    role,
  }: CreateUserParams): Promise<User> => {
    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new ValidationError("Email already exists", { email });
    }

    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (authError) {
      throw new DatabaseError("Failed to create auth user", {
        email,
        error: authError.message,
      });
    }

    const user = await userRepository.create({
      id: authData.user.id,
      email,
      name,
      role,
    });

    return user;
  },

  deleteUser: async (userId: string): Promise<void> => {
    await userRepository.delete(userId);

    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (error) {
      throw new DatabaseError("Failed to delete auth user", {
        userId,
        error: error.message,
      });
    }
  },

  updatePassword: async (
    userId: string,
    newPassword: string,
  ): Promise<void> => {
    const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
      password: newPassword,
    });

    if (error) {
      throw new DatabaseError("Failed to update password", {
        userId,
        error: error.message,
      });
    }
  },
};
