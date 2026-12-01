import { supabase } from "@/lib/supabaseClient";

export async function fetchLembagaDetail(id: string) {
  const { data, error } = await supabase
    .from("lpk_bersih")
    .select("*, verifikator(id, nama)")
    .eq("uuid", id)
    .single();

  if (error) throw new Error(`Failed to load lembaga: ${error.message}`);
  return data;
}

export async function updateLembagaVerifikator(
  idLembaga: string,
  idVerifikator: string | null,
): Promise<void> {
  const { data, error } = await supabase
    .from("lpk_bersih")
    .update({ verifikator_id: idVerifikator })
    .eq("uuid", idLembaga)
    .select("uuid");

  if (error) throw new Error(`Gagal update lembaga: ${error.message}`);
  if (data.length === 0)
    throw new Error(`Tidak ada perubahan tersimpan (mungkin tidak punya izin)`);
}
