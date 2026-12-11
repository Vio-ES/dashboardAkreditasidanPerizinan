import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createVerifikator,
  deleteVerifikator,
  fetchJumlahLembagaByVerifikator,
  fetchVerifikatorList,
  updateVerifikator,
} from "@/lib/api/verifikator";
import { updateLembagaVerifikator } from "@/lib/api/lembaga";

const KEYS_AFFECTED_BY_VERIFIKATOR = [
  ["verifikator"],
  ["module", "mod-lpk"],
  ["lembaga"],
];

export function useVerifikatorList() {
  return useQuery({
    queryKey: ["verifikator"],
    queryFn: () => fetchVerifikatorList(),
  });
}

export function useUpdateLembagaVerifikator(lembagaId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (verifikatorId: string | null) =>
      updateLembagaVerifikator(lembagaId, verifikatorId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["module", "mod-lpk"] }),
        queryClient.invalidateQueries({ queryKey: ["lembaga", lembagaId] }),
      ]);
    },
  });
}

export function useCreateVerifikator() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (nama: string) => createVerifikator(nama),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["verifikator"] });
    },
  });
}

export function useUpdateVerifikator() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, nama }: { id: string; nama: string }) =>
      updateVerifikator(id, nama),
    onSuccess: async () => {
      await Promise.all(
        KEYS_AFFECTED_BY_VERIFIKATOR.map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      );
    },
  });
}

export function useDeleteVerifikator() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteVerifikator(id),
    onSuccess: async () => {
      await Promise.all(
        KEYS_AFFECTED_BY_VERIFIKATOR.map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      );
    },
  });
}

export function useJumlahLembagaByVerifikator(verifikatorId: string) {
  return useQuery({
    queryKey: ["verifikator", verifikatorId, "jumlah-lembaga"],
    queryFn: () => fetchJumlahLembagaByVerifikator(verifikatorId),
  });
}
