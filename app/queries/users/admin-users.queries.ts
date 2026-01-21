import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  User,
  CreateUserInput,
  UpdateUserInput,
} from "@/connectobpc/users/models/user.model";
import { fetchWithAuth } from "@/lib/http/auth-fetch";

const userKeys = {
  all: ["users"] as const,
  list: () => [...userKeys.all, "list"] as const,
  detail: (id: string) => [...userKeys.all, "detail", id] as const,
};

const fetchUsers = async (): Promise<User[]> => {
  const response = await fetchWithAuth("/api/users");

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Falha ao carregar usuários");
  }

  return response.json();
};

export const getUsersQuery = () => {
  return useQuery({
    queryKey: userKeys.list(),
    queryFn: fetchUsers,
  });
};

const createUser = async (data: CreateUserInput): Promise<User> => {
  const response = await fetchWithAuth("/api/users", {
    method: "POST",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Falha ao criar usuário");
  }

  return response.json();
};

export const createUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
};

const updateUser = async ({
  id,
  data,
}: {
  id: string;
  data: UpdateUserInput;
}): Promise<User> => {
  const response = await fetchWithAuth(`/api/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Falha ao atualizar usuário");
  }

  return response.json();
};

export const updateUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
};
