import { useQuery } from "@tanstack/react-query";
import { VisitorWithStats } from "@/connectobpc/visitors/models/visitor.model";
import { fetchWithAuth } from "@/lib/http/auth-fetch";

const visitorKeys = {
  all: ["visitors"] as const,
  grouped: (startDate?: string, endDate?: string) =>
    [...visitorKeys.all, "grouped", startDate, endDate] as const,
};

interface GroupedVisitorsQueryOptions {
  startDate?: string;
  endDate?: string;
}

const fetchGroupedVisitors = async (
  options?: GroupedVisitorsQueryOptions,
): Promise<VisitorWithStats[]> => {
  const params = new URLSearchParams();
  if (options?.startDate) params.set("startDate", options.startDate);
  if (options?.endDate) params.set("endDate", options.endDate);

  const url = `/api/visitors/grouped${params.toString() ? `?${params.toString()}` : ""}`;
  const response = await fetchWithAuth(url);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Falha ao carregar visitantes");
  }

  return response.json();
};

export const getGroupedVisitorsQuery = (
  options?: GroupedVisitorsQueryOptions,
) => {
  return useQuery({
    queryKey: visitorKeys.grouped(options?.startDate, options?.endDate),
    queryFn: () => fetchGroupedVisitors(options),
  });
};

const updateVisitor = async ({
  id,
  data,
}: {
  id: string;
  data: { name?: string; phone?: string };
}) => {
  const response = await fetchWithAuth(`/api/visitors/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Falha ao atualizar visitante");
  }

  return response.json();
};

import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useUpdateVisitorMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateVisitor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: visitorKeys.all });
    },
  });
};
