import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { medicationService } from "../services/medicationService";
import type { Medication, MedicationInput } from "../types";

export function useMedications(activeOnly = false) {
  const db = useSQLiteContext();
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = activeOnly
        ? await medicationService.getActive(db)
        : await medicationService.getAll(db);
      setMedications(data);
      setError(null);
    } catch {
      setError("Failed to load medications");
    } finally {
      setLoading(false);
    }
  }, [db, activeOnly]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = async (input: MedicationInput) => {
    await medicationService.insert(db, input);
    await refresh();
  };

  const update = async (id: number, input: Partial<MedicationInput>) => {
    await medicationService.update(db, id, input);
    await refresh();
  };

  const getById = async (id: number) => medicationService.getById(db, id);

  const toggleActive = async (id: number, active: boolean) => {
    await medicationService.setActive(db, id, active);
    await refresh();
  };

  const remove = async (id: number) => {
    await medicationService.delete(db, id);
    await refresh();
  };

  return {
    medications,
    loading,
    error,
    refresh,
    add,
    update,
    getById,
    toggleActive,
    remove,
  };
}
