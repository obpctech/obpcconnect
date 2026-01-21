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
