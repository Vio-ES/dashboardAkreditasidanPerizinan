import {
  useCreateVerifikator,
  useDeleteVerifikator,
  useJumlahLembagaByVerifikator,
  useVerifikatorList,
} from "@/hooks/useVerifikator";
import { useState } from "react";

function KonfirmasiHapusVerifikator({
  verifikatorId,
  onYa,
  onTidak,
}: {
  verifikatorId: string;
  onYa: () => void;
  onTidak: () => void;
}) {
  const { data, isError } = useJumlahLembagaByVerifikator(verifikatorId);
  let pesan: string;
  if (isError) pesan = "Gagal menghitung jumlah lembaga";
  else if (data === undefined) pesan = "Menghitung…";
  else if (data === 0) pesan = "Yakin hapus?";
  else pesan = `Masih dipakai ${data} lembaga. Yakin hapus?`;

  return (
    <span>
      {pesan}
      <button onClick={onYa} disabled={data === undefined}>
        Ya
      </button>
      <button onClick={onTidak}>Tidak</button>
    </span>
  );
}

export function VerifikatorPage() {
  const { data, isLoading, error } = useVerifikatorList();
  const [nama, setNama] = useState("");
  const [idHapus, setIdHapus] = useState<string | null>(null);
  const createVerifikator = useCreateVerifikator();
  const deleteVerifikator = useDeleteVerifikator();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNama(e.target.value);
  };

  const handleDelete = (id: string) => {
    deleteVerifikator.mutate(id, { onSuccess: () => setIdHapus(null) });
  };

  const handleStartDelete = (id: string) => {
    deleteVerifikator.reset();
    setIdHapus(id);
  };

  const handleCancelDelete = () => {
    deleteVerifikator.reset();
    setIdHapus(null);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    createVerifikator.mutate(nama, { onSuccess: () => setNama("") });
  };

  if (isLoading) return <div>Memuat...</div>;
  if (error) return <div>{error.message}</div>;

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input type="text" value={nama} onChange={handleChange} />
        <button type="submit">Tambah</button>
      </form>
      {createVerifikator.error && (
        <div role="alert">{createVerifikator.error.message}</div>
      )}
      {!data || data.length === 0 ? (
        <div>Tambahkan nama verifikator pertama</div>
      ) : (
        <ul>
          {data.map((verifikator) => (
            <li key={verifikator.id}>
              <div>
                {verifikator.nama}
                {idHapus !== verifikator.id && (
                  <button onClick={() => handleStartDelete(verifikator.id)}>
                    Hapus
                  </button>
                )}
              </div>
              {idHapus === verifikator.id && (
                <KonfirmasiHapusVerifikator
                  verifikatorId={verifikator.id}
                  onTidak={handleCancelDelete}
                  onYa={() => handleDelete(verifikator.id)}
                />
              )}
              {idHapus === verifikator.id && deleteVerifikator.error && (
                <div role="alert">{deleteVerifikator.error.message}</div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
