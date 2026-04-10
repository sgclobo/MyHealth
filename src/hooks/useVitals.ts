// ─────────────────────────────────────────────────────────────────────────────
// useVitals – data hook for vital_signs
// Requires SQLiteProvider ancestor in the component tree
// ─────────────────────────────────────────────────────────────────────────────
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { vitalsService } from "../services/vitalsService";
import type { VitalSign, VitalSignInput } from "../types";

export function useVitals(limit?: number) {
  const db = useSQLiteContext();
  const [vitals, setVitals] = useState<VitalSign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = limit
        ? await vitalsService.getLatest(db, limit)
        : await vitalsService.getAll(db);
      setVitals(data);
      setError(null);
    } catch (e) {
      setError("Failed to load vitals");
    } finally {
      setLoading(false);
    }
  }, [db, limit]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = async (input: VitalSignInput) => {
    await vitalsService.insert(db, input);
    await refresh();
  };

  const update = async (id: number, input: Partial<VitalSignInput>) => {
    await vitalsService.update(db, id, input);
    await refresh();
  };

  const getById = async (id: number) => vitalsService.getById(db, id);

  const remove = async (id: number) => {
    await vitalsService.delete(db, id);
    await refresh();
  };

  return { vitals, loading, error, refresh, add, update, getById, remove };
}
