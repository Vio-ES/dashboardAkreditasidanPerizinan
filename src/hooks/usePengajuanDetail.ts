import { useQuery } from "@tanstack/react-query";
import { fetchPengajuanDetail } from "@/lib/api/pengajuan";

export function usePengajuanDetail(id: string) {
  return useQuery({
    queryKey: ["pengajuan", id],
    queryFn: () => fetchPengajuanDetail(id),
    enabled: Boolean(id),
  });
}
