import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import type { FilterRule, ModuleFilters, ModuleRow } from "@/types";
import { Badge } from "./Badge";
import { fmt } from "@/lib/utils";
import { FilterSelect } from "./FilterSelect";
import { VerifikatorCell } from "./VerifikatorCell";

interface DataTableProps {
  cols: string[];
  rows: ModuleRow[];
  idKey: string | undefined;
  detailKey?: string;
  statusKey: string;
  moduleKey: string;
  filterRules: FilterRule[];
  filters: ModuleFilters;
  onFilterChange: (column: string, value: string | number | null) => void;
}

export function DataTable({
  cols,
  rows,
  idKey,
  detailKey,
  statusKey,
  moduleKey,
  filterRules,
  filters,
  onFilterChange,
}: DataTableProps) {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      const matchesSearch =
        search.trim() === "" ||
        Object.values(row).some((v) =>
          String(v).toLowerCase().includes(search.toLowerCase()),
        );
      return matchesSearch;
    });
  }, [rows, search]);

  // console.log(
  //   "rows:",
  //   rows.length,
  //   "filtered:",
  //   filtered.length,
  //   "filters:",
  //   filters,
  // );

  // console.log(filterRules[1].column + "check");
  // console.log("idKey:", idKey, "| kunci baris:", Object.keys(rows[0] ?? {}));

  return (
    <div className="rounded-card bg-card shadow-card">
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari data..."
            className="w-full rounded-lg border border-line py-2 pl-9 pr-3 text-sm outline-none focus:border-border"
          />
        </div>
        {/* {filterRules.map((filterRule) => (
          <FilterSelect
            key={filterRule.column}
            moduleKey={moduleKey}
            column={filterRule.column}
            value={filters[filterRule.column] ?? ""}
            options={filterRule.options}
            onFilterChange={onFilterChange}
          />
        ))} */}
      </div>

      <div className="overflow-x-auto">
        <table className="table table-xs">
          <thead>
            <tr className="border-b border-line text-xs font-semibold uppercase tracking-wide text-ink-faint">
              {cols.map((c) => {
                const filterRule = filterRules.find((f) => f.column === c);
                return (
                  <th key={c} className="whitespace-nowrap px-4 py-3 ">
                    {filterRule ? (
                      <FilterSelect
                        key={filterRule.column}
                        moduleKey={moduleKey}
                        column={filterRule.column}
                        value={filters[filterRule.column] ?? ""}
                        options={filterRule.options}
                        onFilterChange={onFilterChange}
                        placeholder={filterRule.label}
                      />
                    ) : (
                      c
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {
              //rendering baris-baris data
              filtered.map((row, i) => (
                <tr
                  key={i}
                  onClick={
                    idKey
                      ? () =>
                          navigate(
                            `/modul/${detailKey ?? moduleKey}/${String(row[idKey])}`,
                          )
                      : undefined
                  }
                  className={`border-b border-line last:border-0 ${idKey ? `hover:bg-surface/60 cursor-pointer` : ``}`}
                >
                  {cols.map((c) => (
                    <td
                      key={c}
                      className="whitespace-nowrap px-4 py-3 text-ink"
                    >
                      {c === "Nama Verifikator" ? (
                        <VerifikatorCell
                          lembagaId={String(row["LPK UUID"])}
                          verifikatorId={row["Verifikator ID"] as string | null}
                          verifikatorNama={
                            row["Nama Verifikator"] as string | null
                          }
                        />
                      ) : c === statusKey ? (
                        <Badge status={String(row[c])} />
                      ) : typeof row[c] === "number" ? (
                        //fmt(row[c] as number
                        String(row[c])
                      ) : (
                        String(row[c])
                      )}
                    </td>
                  ))}
                </tr>
              ))
            }
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={cols.length}
                  className="px-4 py-10 text-center text-sm text-ink-faint"
                >
                  Tidak ada data yang cocok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between px-4 py-3 text-xs text-ink-faint">
        <span>{fmt(filtered.length)} data</span>
        <span>Diperbarui otomatis</span>
      </div>
    </div>
  );
}
