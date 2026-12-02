// src/lib/api/modules.ts
//
// THE SWAP POINT (now wired to Supabase).
// Module *labels/icons* stay as static config (they're UI metadata,
// not data) — only the rows and counts come from the database, via
// the v_mod_* views defined in supabase-schema.sql.

import {
  STATUS_AKREDITASI_LEMBAGA_OPTIONS,
  type FilterRule,
  type ModuleData,
  type ModuleDefinition,
  type ModuleFilters,
  type ModuleRow,
  type SortRule,
} from "@/types";
import { supabase } from "@/lib/supabaseClient";
import { getModuleDefinitions } from "@/data/staticData";

const VIEW_BY_KEY: Record<string, string> = {
  "mod-pengajuan": "v_mod_pengajuan",
  "mod-lpk": "v_mod_lpk_bersih",
  "mod-verifikasi": "v_mod_verifikasi",
  "mod-penugasan": "v_mod_penugasan",
  "mod-asesmen": "v_mod_asesmen",
  "mod-review": "v_mod_review",
  "mod-keputusan": "v_mod_keputusan",
  "mod-sertifikat": "v_mod_sertifikat",
  "mod-pembiayaan": "v_mod_pembiayaan",
  "mod-monitoring": "v_mod_monitoring",
  "mod-laporan": "v_mod_laporan",
};

const TABLE_BY_KEY: Record<string, string> = {
  "mod-pengajuan": "pengajuan",
  "mod-lpk": "lpk_bersih",
  "mod-verifikasi": "verifikasi",
  "mod-penugasan": "penugasan",
  "mod-asesmen": "asesmen",
  "mod-review": "review",
  "mod-keputusan": "keputusan",
  "mod-sertifikat": "sertifikat",
  "mod-pembiayaan": "pembiayaan",
};

const SORT_BY_KEY: Record<string, SortRule[] | undefined> = {
  "mod-lpk": [
    { column: "Tanggal Input", ascending: false },
    { column: "Nama LPK", ascending: false },
  ],
};

const FILTERS_BY_KEY: Record<string, FilterRule[] | undefined> = {
  "mod-lpk": [
    {
      column: "Status",
      label: "Status",
      options: STATUS_AKREDITASI_LEMBAGA_OPTIONS,
    },
    { column: "Tahun Akreditasi", label: "Tahun Akreditasi" },
    { column: "Provinsi", label: "Provinsi" },
    { column: "Jenis Lembaga", label: "Jenis Lembaga" },
  ],
};

export async function fetchModuleDefinitions(): Promise<ModuleDefinition[]> {
  const definitions = getModuleDefinitions();

  const withCounts = await Promise.all(
    definitions.map(async (def: ModuleDefinition) => {
      const view = VIEW_BY_KEY[def.key];
      if (!view) return def;
      const { count, error } = await supabase
        .from(view)
        .select("*", { count: "exact", head: true });
      if (error) {
        console.error(`Failed to count ${view}`, error);
        return def;
      }
      return { ...def, count: count ?? 0 };
    }),
  );
  return withCounts;
}

export async function fetchModuleData(
  key: string,
  page: number,
  pageSize: number,
  filters: ModuleFilters,
): Promise<ModuleData> {
  const definitions = getModuleDefinitions();
  const def = definitions.find((m: ModuleDefinition) => m.key === key);
  const view = VIEW_BY_KEY[key];
  if (!def || !view) throw new Error(`Unknown module: ${key}`);

  const from = pageSize * page - pageSize;
  const to = from + pageSize - 1;

  let query = supabase.from(view).select("*", { count: "exact" });
  const sortRules = SORT_BY_KEY[key] ?? [];
  for (const rule of sortRules) {
    query = query.order(rule.column, {
      ascending: rule.ascending,
      nullsFirst: false,
    });
  }

  const filterRules = FILTERS_BY_KEY[key] ?? [];
  for (const filterRule of filterRules) {
    const value = filters[filterRule.column];
    if (value !== null && value !== undefined)
      query = query.eq(filterRule.column, value);
  }

  const { data, error, count } = await query.range(from, to);
  if (error) throw new Error(`Failed to load ${key}: ${error.message}`);

  return {
    ...def,
    rows: (data ?? []) as ModuleRow[],
    count: count ?? 0,
    filterRules: filterRules,
  };
}

export async function fetchFilterOptions(key: string, column: string) {
  const view = VIEW_BY_KEY[key];

  if (!view) throw new Error(`Unknown module: ${key}`);

  const query = supabase.from(view).select(`"${column}"`);

  const { data, error } = await query;
  if (error) throw new Error(`Failed to load ${key}: ${error.message}`);

  const rows = (data ?? []) as unknown as ModuleRow[];
  const filteredRows = Array.from(new Set(rows.map((r) => r[column]))).filter(
    (r) => r != null && r !== "-",
  );
  return filteredRows.sort((a, b) =>
    b.toString().localeCompare(a.toString(), undefined, { numeric: true }),
  );
}

export async function fetchAllModuleRows(key: string): Promise<ModuleRow[]> {
  const view = VIEW_BY_KEY[key];
  if (!view) throw new Error(`Unknown module: ${key}`);

  let query = supabase.from(view).select("*");
  const sortRules = SORT_BY_KEY[key] ?? [];
  for (const rule of sortRules) {
    query = query.order(rule.column, {
      ascending: rule.ascending,
      nullsFirst: false,
    });
  }

  const { data, error } = await query;
  if (error) throw new Error(`Failed to load ${key}: ${error.message}`);

  return (data ?? []) as ModuleRow[];
}

export async function createModuleRow(
  key: string,
  payload: Record<string, unknown>,
): Promise<void> {
  const table = TABLE_BY_KEY[key];
  if (!table) {
    throw new Error(
      `No writable table mapped for module "${key}" yet — add it to TABLE_BY_KEY.`,
    );
  }
  // NOTE: payload here is whatever the "Tambah Data" form collects,
  // keyed by the *view's* display column names (e.g. "Nama LPK").
  // You'll want a small per-module mapper from display columns to
  // real column/foreign-key values (e.g. looking up lpk_id from a
  // chosen LPK name) before inserting — that logic belongs here,
  // not in the UI component.
  const { error } = await supabase.from(table).insert(payload);
  if (error)
    throw new Error(`Failed to create row in ${table}: ${error.message}`);
}
