import { supabaseAdmin } from "@/lib/supabase/admin";
import { DatabaseError } from "@/connectobpc/errors";

const AVATARS_BUCKET = "avatars";

interface UploadAvatarParams {
  userId: string;
  file: Buffer;
  contentType: string;
}

interface UploadAvatarResult {
  url: string;
  path: string;
}

export const avatarRepository = {
  upload: async ({
    userId,
    file,
    contentType,
  }: UploadAvatarParams): Promise<UploadAvatarResult> => {
    const extension = contentType.split("/")[1] || "png";
    const fileName = `${userId}/avatar-${Date.now()}.${extension}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from(AVATARS_BUCKET)
      .upload(fileName, file, {
        contentType,
        upsert: true,
      });

    if (uploadError) {
      throw new DatabaseError("Falha ao fazer upload do avatar", {
        error: uploadError.message,
      });
    }

    const { data: publicUrl } = supabaseAdmin.storage
      .from(AVATARS_BUCKET)
      .getPublicUrl(fileName);

    return {
      url: publicUrl.publicUrl,
      path: fileName,
    };
  },

  delete: async (path: string): Promise<void> => {
    const { error } = await supabaseAdmin.storage
      .from(AVATARS_BUCKET)
      .remove([path]);

    if (error) {
      throw new DatabaseError("Falha ao remover avatar", {
        error: error.message,
      });
    }
  },
};
