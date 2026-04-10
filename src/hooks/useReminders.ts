import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { reminderService } from "../services/reminderService";
import type { Reminder, ReminderInput } from "../types";

export function useReminders(activeOnly = false, limit?: number) {
  const db = useSQLiteContext();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = activeOnly
        ? await reminderService.getActive(db, limit)
        : await reminderService.getAll(db);
      setReminders(data);
    } finally {
      setLoading(false);
    }
  }, [db, activeOnly, limit]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = async (input: ReminderInput) => {
    await reminderService.insert(db, input);
    await refresh();
  };

  const update = async (id: number, input: Partial<ReminderInput>) => {
    await reminderService.update(db, id, input);
    await refresh();
  };

  const toggleActive = async (id: number, active: boolean) => {
    await reminderService.setActive(db, id, active);
    await refresh();
  };

  const remove = async (id: number) => {
    await reminderService.delete(db, id);
    await refresh();
  };

  return { reminders, loading, refresh, add, update, toggleActive, remove };
}
