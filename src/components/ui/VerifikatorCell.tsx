import { useUpdateLembagaVerifikator } from "@/hooks/useVerifikator";
import { UserContext } from "@/lib/AuthContext";
import { useContext } from "react";
import { VerifikatorSelect } from "./VerifikatorSelect";

interface VerifikatorSelectProps {
  lembagaId: string;
  verifikatorId: string | null;
  verifikatorNama: string | null;
}

export function VerifikatorCell({
  lembagaId,
  verifikatorId,
  verifikatorNama,
}: VerifikatorSelectProps) {
  const role = useContext(UserContext);
  const { mutate } = useUpdateLembagaVerifikator(lembagaId);
  return role === "admin" ? (
    <div onClick={(e) => e.stopPropagation()}>
      <VerifikatorSelect
        value={verifikatorId}
        onVerifikatorChange={(verifikatorId) => mutate(verifikatorId)}
      />
    </div>
  ) : (
    <div>{verifikatorNama ?? "-"}</div>
  );
}
