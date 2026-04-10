import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { eventService } from "../services/eventService";
import type { HealthEvent, HealthEventInput } from "../types";

export function useEvents(limit?: number) {
  const db = useSQLiteContext();
  const [events, setEvents] = useState<HealthEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = limit
        ? await eventService.getRecent(db, limit)
        : await eventService.getAll(db);
      setEvents(data);
      setError(null);
    } catch {
      setError("Failed to load events");
    } finally {
      setLoading(false);
    }
  }, [db, limit]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = async (input: HealthEventInput) => {
    await eventService.insert(db, input);
    await refresh();
  };

  const update = async (id: number, input: Partial<HealthEventInput>) => {
    await eventService.update(db, id, input);
    await refresh();
  };

  const getById = async (id: number) => eventService.getById(db, id);

  const remove = async (id: number) => {
    await eventService.delete(db, id);
    await refresh();
  };

  return { events, loading, error, refresh, add, update, getById, remove };
}
