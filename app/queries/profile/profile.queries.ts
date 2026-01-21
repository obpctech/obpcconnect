import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UpdateProfileInput } from "@/connectobpc/users/models/profile.model";
import { User } from "@/connectobpc/users/models/user.model";
import { fetchWithAuth } from "@/lib/http/auth-fetch";

const profileKeys = {
  all: ["profile"] as const,
  me: () => [...profileKeys.all, "me"] as const,
};

const updateProfile = async (data: UpdateProfileInput): Promise<User> => {
  const response = await fetchWithAuth("/api/profile", {
    method: "PATCH",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Falha ao atualizar perfil");
  }

  return response.json();
};

export const updateProfileMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (data) => {
      queryClient.setQueryData(profileKeys.me(), data);
    },
  });
};

interface UploadAvatarResult {
  avatarUrl: string;
}

const uploadAvatar = async (file: File): Promise<UploadAvatarResult> => {
  const formData = new FormData();
  formData.append("file", file);

  const { getAuthToken } = await import("@/lib/http/auth-fetch");
  const token = await getAuthToken();

  const response = await fetch("/api/profile/avatar", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Falha ao fazer upload do avatar");
  }

  return response.json();
};

export const uploadAvatarMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadAvatar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
  });
};
