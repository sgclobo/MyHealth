// ─────────────────────────────────────────────────────────────────────────────
// useProfile – hook for reading/writing the user profile
// ─────────────────────────────────────────────────────────────────────────────
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { profileService } from "../services/profileService";
import type { UserProfile, UserProfileInput } from "../types";

export function useProfile() {
  const db = useSQLiteContext();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await profileService.get(db);
      setProfile(data);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const save = async (input: UserProfileInput) => {
    await profileService.upsert(db, input);
    await refresh();
  };

  return { profile, loading, refresh, save };
}
