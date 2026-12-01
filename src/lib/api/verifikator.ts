import { supabase } from "@/lib/supabaseClient";

export type Verifikator = { id: string; nama: string };

export async function fetchVerifikatorList(): Promise<Verifikator[]> {
  const { data, error } = await supabase
    .from("verifikator")
    .select("id, nama")
    .order("nama")
    .overrideTypes<Verifikator[]>();

  if (error) throw new Error(`Failed to load verifikator: ${error.message}`);
  return data;
}

export async function createVerifikator(nama: string): Promise<void> {
  const namaVerifikator = nama.trim();
  if (!namaVerifikator) throw new Error("Nama verifikator tidak boleh kosong");
  const { error } = await supabase
    .from("verifikator")
    .insert({ nama: namaVerifikator });
  if (error) {
    if (error.code === "23505") throw new Error("Nama verifikator sudah ada");
    throw new Error(
      `Error saat menambahkan nama verifikator: ${error.message}`,
    );
  }
}

export async function updateVerifikator(
  id: string,
  nama: string,
): Promise<void> {
  const namaVerifikator = nama.trim();
  if (!namaVerifikator) throw new Error("Nama verifikator tidak boleh kosong");
  const { data, error } = await supabase
    .from("verifikator")
    .update({ nama: namaVerifikator })
    .eq("id", id)
    .select("id");
  if (error) {
    if (error.code === "23505") throw new Error("Nama verifikator sudah ada");
    throw new Error(`Error saat mengubah nama verifikator: ${error.message}`);
  }
  if (data.length === 0)
    throw new Error("Tidak ada perubahan tersimpan (mungkin tidak punya izin)");
}

export async function deleteVerifikator(id: string): Promise<void> {
  const { data, error } = await supabase
    .from("verifikator")
    .delete()
    .eq("id", id)
    .select("id");
  if (error)
    throw new Error(`Error saat menghapus verifikator: ${error.message}`);

  if (data.length === 0)
    throw new Error("Tidak ada perubahan tersimpan (mungkin tidak punya izin)");
}

export async function fetchJumlahLembagaByVerifikator(
  id: string,
): Promise<number> {
  const { count, error } = await supabase
    .from("lpk_bersih")
    .select("*", { count: "exact", head: true })
    .eq("verifikator_id", id);
  if (error)
    throw new Error(
      `Gagal menghitung jumlah lembaga yang menjadi tanggung jawab verifikator dengan id ${id}: ${error.message}`,
    );
  return count ?? 0;
}
