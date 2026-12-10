import { supabase } from "@/lib/supabaseClient";
import { PengajuanItem } from "@/types";

export async function fetchPengajuanDetail(
  id: string,
): Promise<PengajuanItem | null> {
  const { data, error } = await supabase
    .from("pengajuan")
    .select("*, lpk_bersih(vin, nama_lembaga)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`Failed to load pengajuan: ${error.message}`);
  return data;
}
