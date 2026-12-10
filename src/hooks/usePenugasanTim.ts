import { useQuery } from "@tanstack/react-query";
import { fetchPenugasanTim } from "@/lib/api/penugasan";
import { PenugasanWithAsesor, PeranPenugasan } from "@/types";

// di luar fungsi: dibuat sekali, bukan tiap render
const URUTAN_PERAN: Record<PeranPenugasan, number> = {
  Ketua: 0,
  Anggota: 1,
};

function urutkanPeran(daftar: PenugasanWithAsesor[]): PenugasanWithAsesor[] {
  return [...daftar].sort(
    (a, b) => (URUTAN_PERAN[a.peran] ?? 99) - (URUTAN_PERAN[b.peran] ?? 99),
  );
}

export function usePenugasanTim(pengajuanId: string) {
  return useQuery({
    queryKey: ["penugasan", pengajuanId],
    queryFn: () => fetchPenugasanTim(pengajuanId),
    enabled: Boolean(pengajuanId),
    select: urutkanPeran,
  });
}
