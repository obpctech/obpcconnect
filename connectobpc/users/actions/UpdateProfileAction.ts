import { supabaseAdmin } from "@/lib/supabase/admin";
import { userRepository } from "@/connectobpc/users/repositories/user.repository";
import { UpdateProfileInput } from "@/connectobpc/users/models/profile.model";
import { User } from "@/connectobpc/users/models/user.model";
import { ValidationError, NotFoundError } from "@/connectobpc/errors";

interface UpdateProfileParams {
  userId: string;
  input: UpdateProfileInput;
}

export const updateProfileAction = async ({
  userId,
  input,
}: UpdateProfileParams): Promise<User> => {
  const existingUser = await userRepository.findById(userId);
  if (!existingUser) {
    throw new NotFoundError("Usuário não encontrado", { userId });
  }

  if (input.newPassword && input.currentPassword) {
    const { error: signInError } = await supabaseAdmin.auth.signInWithPassword({
      email: existingUser.email,
      password: input.currentPassword,
    });

    if (signInError) {
      throw new ValidationError("Senha atual incorreta", {
        field: "currentPassword",
      });
    }

    const { error: updatePasswordError } =
      await supabaseAdmin.auth.admin.updateUserById(userId, {
        password: input.newPassword,
      });

    if (updatePasswordError) {
      throw new ValidationError("Erro ao atualizar senha", {
        error: updatePasswordError.message,
      });
    }
  }

  const updatedUser = await userRepository.update(userId, {
    name: input.name,
    avatarUrl: input.avatarUrl,
  });

  return updatedUser;
};
