import { supabase } from "@/lib/supabaseClient";
import { PenugasanWithAsesor } from "@/types";

export async function fetchPenugasanTim(
  pengajuanId: string,
): Promise<PenugasanWithAsesor[]> {
  const { data, error } = await supabase
    .from("penugasan")
    .select("*, asesor(nama)")
    .eq("pengajuan_id", pengajuanId);

  if (error) throw new Error(`Failed to load penugasan: ${error.message}`);
  return data;
}
