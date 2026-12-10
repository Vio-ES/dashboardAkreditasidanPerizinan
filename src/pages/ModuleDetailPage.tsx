import { useParams } from "react-router-dom";
import { LembagaDetail } from "@/components/ui/details/LembagaDetail";
import type { ComponentType } from "react";
import { PengajuanDetail } from "@/components/ui/details/PengajuanDetail";

type DetailComponent = ComponentType<{
  id: string;
}>;

const DETAIL_BY_KEY: Partial<Record<string, DetailComponent>> = {
  "mod-pengajuan": PengajuanDetail,
  "mod-lpk": LembagaDetail,
};

export function ModuleDetailPage() {
  const { key = "", id = "" } = useParams();
  const ActiveDetailPage = DETAIL_BY_KEY[key];
  if (!ActiveDetailPage)
    return (
      <div className="p-6 text-sm text-ink-faint">Detail belum tersedia</div>
    );
  return <ActiveDetailPage id={id} />;
}
