import { useQuery } from "@tanstack/react-query";
import { User } from "@/connectobpc/users/models/user.model";

const userKeys = {
  all: ["users"] as const,
  stickers: () => [...userKeys.all, "stickers"] as const,
  detail: (id: string) => [...userKeys.all, "detail", id] as const,
};

const fetchStickers = async (): Promise<User[]> => {
  const response = await fetch("/api/users/stickers");
  if (!response.ok) {
    throw new Error("Falha ao buscar stickers");
  }
  return response.json();
};

export const getStickersQuery = () => {
  return useQuery({
    queryKey: userKeys.stickers(),
    queryFn: fetchStickers,
  });
};
