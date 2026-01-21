import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  RegisterVisitInput,
  RegisterVisitResult,
  VisitWithRelations,
} from "@/connectobpc/visits/models/visit.model";
import { fetchWithAuth } from "@/lib/http/auth-fetch";

const visitKeys = {
  all: ["visits"] as const,
  list: (startDate?: string, endDate?: string) =>
    [...visitKeys.all, "list", startDate, endDate] as const,
  register: () => [...visitKeys.all, "register"] as const,
};

interface VisitsQueryOptions {
  startDate?: string;
  endDate?: string;
}

const fetchVisits = async (
  options?: VisitsQueryOptions,
): Promise<VisitWithRelations[]> => {
  const params = new URLSearchParams();
  if (options?.startDate) params.set("startDate", options.startDate);
  if (options?.endDate) params.set("endDate", options.endDate);

  const url = `/api/visits${params.toString() ? `?${params.toString()}` : ""}`;
  const response = await fetchWithAuth(url);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Falha ao carregar visitas");
  }

  return response.json();
};

export const getVisitsQuery = (options?: VisitsQueryOptions) => {
  return useQuery({
    queryKey: visitKeys.list(options?.startDate, options?.endDate),
    queryFn: () => fetchVisits(options),
  });
};

const registerVisit = async (
  data: RegisterVisitInput,
): Promise<RegisterVisitResult> => {
  const response = await fetchWithAuth("/api/visits/register", {
    method: "POST",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Falha ao registrar visita");
  }

  return response.json();
};

export const registerVisitMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: registerVisit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: visitKeys.all });
    },
  });
};
