// Aggregated history hook – medical history, allergies, procedures
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { allergyService } from "../services/allergyService";
import { medicalHistoryService } from "../services/medicalHistoryService";
import { procedureService } from "../services/procedureService";
import type {
    Allergy,
    AllergyInput,
    MedicalHistory,
    MedicalHistoryInput,
    Procedure,
    ProcedureInput,
} from "../types";

export function useHistory() {
  const db = useSQLiteContext();
  const [history, setHistory] = useState<MedicalHistory[]>([]);
  const [allergies, setAllergies] = useState<Allergy[]>([]);
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [h, a, p] = await Promise.all([
        medicalHistoryService.getAll(db),
        allergyService.getAll(db),
        procedureService.getAll(db),
      ]);
      setHistory(h);
      setAllergies(a);
      setProcedures(p);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Medical history
  const addHistory = async (input: MedicalHistoryInput) => {
    await medicalHistoryService.insert(db, input);
    await refresh();
  };
  const updateHistory = async (
    id: number,
    input: Partial<MedicalHistoryInput>,
  ) => {
    await medicalHistoryService.update(db, id, input);
    await refresh();
  };
  const deleteHistory = async (id: number) => {
    await medicalHistoryService.delete(db, id);
    await refresh();
  };

  // Allergies
  const addAllergy = async (input: AllergyInput) => {
    await allergyService.insert(db, input);
    await refresh();
  };
  const updateAllergy = async (id: number, input: Partial<AllergyInput>) => {
    await allergyService.update(db, id, input);
    await refresh();
  };
  const deleteAllergy = async (id: number) => {
    await allergyService.delete(db, id);
    await refresh();
  };

  // Procedures
  const addProcedure = async (input: ProcedureInput) => {
    await procedureService.insert(db, input);
    await refresh();
  };
  const updateProcedure = async (
    id: number,
    input: Partial<ProcedureInput>,
  ) => {
    await procedureService.update(db, id, input);
    await refresh();
  };
  const deleteProcedure = async (id: number) => {
    await procedureService.delete(db, id);
    await refresh();
  };

  return {
    history,
    allergies,
    procedures,
    loading,
    refresh,
    addHistory,
    updateHistory,
    deleteHistory,
    addAllergy,
    updateAllergy,
    deleteAllergy,
    addProcedure,
    updateProcedure,
    deleteProcedure,
  };
}
