import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { labService } from "../services/labService";
import type { LabResult, LabResultInput } from "../types";

export function useLabs(limit?: number) {
  const db = useSQLiteContext();
  const [labs, setLabs] = useState<LabResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = limit
        ? await labService.getLatest(db, limit)
        : await labService.getAll(db);
      setLabs(data);
      setError(null);
    } catch {
      setError("Failed to load labs");
    } finally {
      setLoading(false);
    }
  }, [db, limit]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = async (input: LabResultInput) => {
    await labService.insert(db, input);
    await refresh();
  };

  const update = async (id: number, input: Partial<LabResultInput>) => {
    await labService.update(db, id, input);
    await refresh();
  };

  const getById = async (id: number) => labService.getById(db, id);

  const remove = async (id: number) => {
    await labService.delete(db, id);
    await refresh();
  };

  return { labs, loading, error, refresh, add, update, getById, remove };
}
