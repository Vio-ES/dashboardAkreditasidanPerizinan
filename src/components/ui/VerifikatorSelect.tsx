import { useVerifikatorList } from "@/hooks/useVerifikator";

interface VerifikatorSelectProps {
  value: string | null;
  onVerifikatorChange: (value: string | null) => void;
}

export function VerifikatorSelect({
  value,
  onVerifikatorChange,
}: VerifikatorSelectProps) {
  const { data = [], isLoading } = useVerifikatorList();

  return (
    <select
      value={value ?? ""}
      onChange={(e) =>
        onVerifikatorChange(e.target.value === "" ? null : e.target.value)
      }
      disabled={isLoading}
      className="border-0 bg-transparent px-3 py-2 text-sm text-ink font-semibold uppercase tracking-wide outline-none cursor-pointer focus:border-border sm:w-56"
    >
      <option value="">Belum ada verifikator</option>
      {data.map((verifikator) => (
        <option key={verifikator.id} value={verifikator.id}>
          {verifikator.nama}
        </option>
      ))}
    </select>
  );
}
