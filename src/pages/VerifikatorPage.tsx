import { useState } from "react";
import { Topbar } from "@/components/layout/Topbar";
import { Card } from "@/components/ui/Card";
import {
  useCreateVerifikator,
  useDeleteVerifikator,
  useJumlahLembagaByVerifikator,
  useUpdateVerifikator,
  useVerifikatorList,
} from "@/hooks/useVerifikator";

const BTN = "btn btn-sm btn-ghost";
const BTN_DANGER = "btn btn-sm btn-error";
const BTN_PRIMARY = "btn btn-sm btn-primary";

const INPUT = "input input-bordered input-sm min-w-[160px] flex-1";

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
    <span className="flex flex-wrap items-center gap-2 text-xs text-ink">
      {pesan}

      <button
        onClick={onYa}
        disabled={data === undefined}
        className={BTN_DANGER}
      >
        Ya
      </button>

      <button onClick={onTidak} className="btn btn-sm btn-outline">
        Tidak
      </button>
    </span>
  );
}

function KonfirmasiEditVerifikator({
  verifikatorId,
  onYa,
  onTidak,
  disabled,
}: {
  verifikatorId: string;
  onYa: () => void;
  onTidak: () => void;
  disabled: boolean;
}) {
  const { data, isError } = useJumlahLembagaByVerifikator(verifikatorId);

  let pesan: string;
  if (isError) pesan = "Gagal menghitung jumlah lembaga";
  else if (data === undefined) pesan = "Menghitung…";
  else if (data === 0) pesan = "Yakin edit?";
  else if (disabled) pesan = "Nama tidak boleh kosong";
  else pesan = `Masih dipakai ${data} lembaga. Yakin edit?`;

  return (
    <span className="flex flex-wrap items-center gap-2 text-xs text-ink">
      {pesan}

      <button
        onClick={onYa}
        disabled={data === undefined || disabled}
        className={BTN_DANGER}
      >
        Simpan
      </button>

      <button onClick={onTidak} className="btn btn-sm btn-outline">
        Batal
      </button>
    </span>
  );
}

export function VerifikatorPage() {
  const { data, isLoading, error } = useVerifikatorList();

  const [nama, setNama] = useState("");
  const [idHapus, setIdHapus] = useState<string | null>(null);

  const [idUbah, setIdUbah] = useState<string | null>(null);
  const [namaBaru, setNamaBaru] = useState("");
  const namaBaruKosong = namaBaru.trim() === "";

  const createVerifikator = useCreateVerifikator();
  const deleteVerifikator = useDeleteVerifikator();
  const updateVerifikator = useUpdateVerifikator();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNama(e.target.value);
  };

  const handleStartDelete = (id: string) => {
    handleCancelEdit();
    deleteVerifikator.reset();
    setIdHapus(id);
  };

  const handleCancelDelete = () => {
    deleteVerifikator.reset();
    setIdHapus(null);
  };

  const handleDelete = (id: string) => {
    deleteVerifikator.mutate(id, {
      onSuccess: () => setIdHapus(null),
    });
  };

  const handleStartEdit = (id: string, nama: string) => {
    handleCancelDelete();
    updateVerifikator.reset();
    setIdUbah(id);
    setNamaBaru(nama);
  };

  const handleCancelEdit = () => {
    updateVerifikator.reset();
    setIdUbah(null);
  };

  const handleEdit = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNamaBaru(e.target.value);
  };

  const handleSubmitEdit = (id: string) => {
    if (namaBaruKosong) return;
    updateVerifikator.mutate(
      { id, nama: namaBaru },
      {
        onSuccess: () => setIdUbah(null),
      },
    );
  };

  const handleKeyDownEdit = (
    e: React.KeyboardEvent<HTMLInputElement>,
    id: string,
  ) => {
    if (e.key === "Enter") handleSubmitEdit(id);
    if (e.key === "Escape") handleCancelEdit();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    createVerifikator.mutate(nama, {
      onSuccess: () => setNama(""),
    });
  };

  if (isLoading)
    return <div className="p-6 text-sm text-ink-faint">Memuat...</div>;

  if (error)
    return (
      <div className="p-6 text-sm text-ink-faint">
        Gagal memuat: {error.message}
      </div>
    );

  return (
    <>
      <Topbar
        title="Kelola Verifikator"
        subtitle="Daftar nama verifikator yang dapat dipilih pada tabel lembaga"
      />

      <div className="mx-auto w-full max-w-3xl p-6">
        <Card title="Daftar Verifikator">
          {!data || data.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink-faint">
              Tambahkan nama verifikator pertama
            </p>
          ) : (
            <ul>
              {data.map((verifikator) => (
                <li
                  key={verifikator.id}
                  className="flex flex-wrap items-center gap-2 border-b border-line py-2.5 text-sm"
                >
                  {idUbah !== verifikator.id && (
                    <>
                      <span className="min-w-[160px] flex-1 font-bold text-ink">
                        {verifikator.nama}
                      </span>
                      <button
                        onClick={() =>
                          handleStartEdit(verifikator.id, verifikator.nama)
                        }
                        aria-label={`Edit ${verifikator.nama}`}
                        className={BTN}
                      >
                        Edit
                      </button>
                    </>
                  )}
                  {idUbah === verifikator.id && (
                    <>
                      <input
                        type="text"
                        placeholder={verifikator.nama}
                        value={namaBaru}
                        onChange={handleEdit}
                        onKeyDown={(e) => handleKeyDownEdit(e, verifikator.id)}
                        autoFocus
                        className={INPUT}
                      />
                      <KonfirmasiEditVerifikator
                        verifikatorId={verifikator.id}
                        onTidak={handleCancelEdit}
                        onYa={() => handleSubmitEdit(verifikator.id)}
                        disabled={namaBaruKosong}
                      />
                    </>
                  )}

                  {idUbah === verifikator.id && updateVerifikator.error && (
                    <p role="alert" className="basis-full text-xs text-red">
                      {updateVerifikator.error.message}
                    </p>
                  )}

                  {idHapus !== verifikator.id && idUbah !== verifikator.id && (
                    <button
                      onClick={() => handleStartDelete(verifikator.id)}
                      aria-label={`Hapus ${verifikator.nama}`}
                      className={BTN}
                    >
                      Hapus
                    </button>
                  )}

                  {idHapus === verifikator.id && (
                    <KonfirmasiHapusVerifikator
                      verifikatorId={verifikator.id}
                      onTidak={handleCancelDelete}
                      onYa={() => handleDelete(verifikator.id)}
                    />
                  )}

                  {idHapus === verifikator.id && deleteVerifikator.error && (
                    <p role="alert" className="basis-full text-xs text-red">
                      {deleteVerifikator.error.message}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5">
            <div className="mb-2 text-xs font-semibold text-ink">
              Tambah verifikator baru
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="text"
                value={nama}
                onChange={handleChange}
                placeholder="Nama lengkap verifikator"
                aria-label="Nama verifikator baru"
                className={INPUT}
              />

              <button type="submit" className={BTN_PRIMARY}>
                Tambah ke daftar
              </button>
            </form>

            {createVerifikator.error && (
              <p role="alert" className="mt-3 text-xs text-red">
                {createVerifikator.error.message}
              </p>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
