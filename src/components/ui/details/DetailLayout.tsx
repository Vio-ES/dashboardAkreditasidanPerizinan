import { ReactNode } from "react";
import { Topbar } from "@/components/layout/Topbar";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export interface DetailLayoutProps {
  title: string;
  subtitle: string | null;
  children: ReactNode;
  isLoading: boolean;
  error: Error | null;
}

export function DetailLayout({
  title,
  subtitle,
  children,
  isLoading,
  error,
}: DetailLayoutProps) {
  const { key = "" } = useParams();

  if (isLoading)
    return <div className="p-6 text-sm text-ink-faint">Memuat data...</div>;
  if (error) {
    return (
      <div className="p-6 text-sm text-ink-faint">
        Gagal memuat: {error.message}
      </div>
    );
  }
  return (
    <>
      <Topbar title={title} subtitle={subtitle ?? ""} />
      <Link
        to={`/modul/${key}`}
        className="inline-flex items-center gap-2 p-4 text-sm font-medium text-accent hover:underline"
      >
        <ArrowLeft size={16} />
        Kembali ke daftar
      </Link>
      {children}
    </>
  );
}
