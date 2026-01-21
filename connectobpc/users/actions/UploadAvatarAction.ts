import { avatarRepository } from "@/connectobpc/users/repositories/avatar.repository";
import { userRepository } from "@/connectobpc/users/repositories/user.repository";
import { NotFoundError } from "@/connectobpc/errors";

interface UploadAvatarParams {
  userId: string;
  file: Buffer;
  contentType: string;
}

interface UploadAvatarResult {
  avatarUrl: string;
}

export const uploadAvatarAction = async ({
  userId,
  file,
  contentType,
}: UploadAvatarParams): Promise<UploadAvatarResult> => {
  const existingUser = await userRepository.findById(userId);
  if (!existingUser) {
    throw new NotFoundError("Usuário não encontrado", { userId });
  }

  const result = await avatarRepository.upload({
    userId,
    file,
    contentType,
  });

  await userRepository.update(userId, {
    avatarUrl: result.url,
  });

  return {
    avatarUrl: result.url,
  };
};
