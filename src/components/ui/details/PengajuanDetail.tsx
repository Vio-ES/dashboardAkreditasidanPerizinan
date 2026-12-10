import { DetailLayout } from "./DetailLayout";
import { Building2 } from "lucide-react";
import { Card } from "../Card";
import { Field } from "../Field";
import { Badge } from "../Badge";
import { usePengajuanDetail } from "@/hooks/usePengajuanDetail";
import { Link } from "react-router-dom";
import { usePenugasanTim } from "@/hooks/usePenugasanTim";

export function PengajuanDetail({ id }: { id: string }) {
  const { data, isLoading, error } = usePengajuanDetail(id);
  const {
    data: dataAsesor,
    isLoading: isLoadingAsesor,
    error: errorAsesor,
  } = usePenugasanTim(id);

  return (
    <DetailLayout
      title={"Detail Pengajuan"}
      subtitle={`Halaman ini berisi detail pengajuan ${data?.kode_pengajuan}`}
      isLoading={isLoading}
      error={error}
    >
      {data ? (
        <div className="flex-1">
          <div className="flex items-center gap-4 border-b border-line bg-card px-6 py-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-surface text-ink-faint">
              <Building2 size={28} />
            </div>
            <div className="min-w-0">
              {data.lpk_bersih ? (
                <div className="text-xs text-ink-faint">
                  {`${data.lpk_bersih.nama_lembaga} | ${data.lpk_bersih.vin}`}
                  <Link
                    to={`/modul/mod-lpk/${data.lpk_uuid}`}
                    className="inline-flex items-center gap-2 ml-2 text-xs font-medium text-accent hover:underline"
                  >
                    Detail Lembaga
                  </Link>
                </div>
              ) : null}
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold text-ink">
                  {data.kode_pengajuan}
                </h2>
                <Badge status={String(data.status)} />
                <Badge status={String(data.jenis_layanan)} />
              </div>
            </div>
          </div>

          <div className="space-y-4 p-6">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card title="Info Pengajuan">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Kode Pengajuan" value={data.kode_pengajuan} />
                  <Field
                    label="Nama Lembaga yang mengajukan"
                    value={data.lpk_bersih?.nama_lembaga}
                  />
                  <Field
                    label="Jenis Pengajuan"
                    value={data.jenis_layanan}
                    wide
                  />
                  <Field label="Tanggal Pengajuan" value={data.tanggal_ajuan} />
                  <Field label="Deadline Pengajuan" value={data.sla_deadline} />
                </div>
              </Card>

              <Card title="Progress">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Progress" value={data.status} />
                  <Field label="Tahap" value={data.tahap} />
                </div>
              </Card>
            </div>
            <Card title="Tim Asesor">
              <div className="grid gap-4 sm:grid-cols-2">
                {isLoadingAsesor ? (
                  <div>sedang dimuat ...</div>
                ) : errorAsesor ? (
                  <div>
                    {`Daftar asesor gagal dimuat karena ${errorAsesor.message}`}
                  </div>
                ) : dataAsesor && dataAsesor.length != 0 ? (
                  dataAsesor.map((A) => (
                    <Field key={A.id} label={A.peran} value={A.asesor?.nama} />
                  ))
                ) : (
                  <div>Belum ada Asesor yang menangani pengajuan ini.</div>
                )}
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <div className="p-6 text-sm text-ink-faint">
          Gagal memuat: Data tidak ditemukan
        </div>
      )}
    </DetailLayout>
  );
}
