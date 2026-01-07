import {
  clearWorkoutHistory,
  clearWorkoutProgram,
  loadWorkoutHistory,
  loadWorkoutProgram,
  saveWorkoutHistory,
  saveWorkoutProgram,
} from "@/lib/storage";
import { Exercise, WorkoutHistory, WorkoutProgram } from "@/types/workout";
import * as Crypto from "expo-crypto";
import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

interface WorkoutContextType {
  program: WorkoutProgram | null;
  history: WorkoutHistory;
  isLoading: boolean;
  importProgram: (jsonString: string) => Promise<boolean>;
  exportProgram: () => string | null;
  updateExercise: (
    dayIndex: number,
    exerciseIndex: number,
    updates: Partial<Exercise>
  ) => void;
  updateCardioCompleted: (dayIndex: number, completed: boolean) => void;
  clearProgram: () => Promise<void>;
  getDayProgress: (dayIndex: number) => number;
  finishDay: (dayIndex: number) => Promise<void>;
}

const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);

export function WorkoutProvider({ children }: { children: ReactNode }) {
  const [program, setProgram] = useState<WorkoutProgram | null>(null);
  const [history, setHistory] = useState<WorkoutHistory>({});
  const [isLoading, setIsLoading] = useState(true);

  // Load data on mount
  useEffect(() => {
    async function load() {
      const [savedProgram, savedHistory] = await Promise.all([
        loadWorkoutProgram(),
        loadWorkoutHistory(),
      ]);
      setProgram(savedProgram);
      setHistory(savedHistory);
      setIsLoading(false);
    }
    load();
  }, []);

  // Save program on change
  useEffect(() => {
    if (program && !isLoading) {
      saveWorkoutProgram(program);
    }
  }, [program, isLoading]);

  // Save history on change
  useEffect(() => {
    if (!isLoading) {
      saveWorkoutHistory(history);
    }
  }, [history, isLoading]);

  const importProgram = useCallback(
    async (jsonString: string): Promise<boolean> => {
      try {
        const parsed = JSON.parse(jsonString) as WorkoutProgram;
        if (!parsed.user || !parsed.days || !Array.isArray(parsed.days)) {
          return false;
        }
        setProgram(parsed);
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  const exportProgram = useCallback((): string | null => {
    if (!program) return null;
    return JSON.stringify(program, null, 2);
  }, [program]);

  const updateExercise = useCallback(
    (dayIndex: number, exerciseIndex: number, updates: Partial<Exercise>) => {
      setProgram((prev) => {
        if (!prev) return prev;
        const newProgram = { ...prev };
        newProgram.days = [...prev.days];
        newProgram.days[dayIndex] = { ...prev.days[dayIndex] };
        newProgram.days[dayIndex].exercises = [
          ...prev.days[dayIndex].exercises,
        ];
        newProgram.days[dayIndex].exercises[exerciseIndex] = {
          ...prev.days[dayIndex].exercises[exerciseIndex],
          ...updates,
        };
        return newProgram;
      });
    },
    []
  );

  const updateCardioCompleted = useCallback(
    (dayIndex: number, completed: boolean) => {
      setProgram((prev) => {
        if (!prev || !prev.days[dayIndex].cardio) return prev;
        const newProgram = { ...prev };
        newProgram.days = [...prev.days];
        newProgram.days[dayIndex] = { ...prev.days[dayIndex] };
        newProgram.days[dayIndex].cardio = {
          ...prev.days[dayIndex].cardio!,
          completed,
        };
        return newProgram;
      });
    },
    []
  );

  const clearProgram = useCallback(async () => {
    await clearWorkoutProgram();
    await clearWorkoutHistory(); // Optional: clear history too? Or separate? Let's clear both for "Reset App" feel
    setProgram(null);
    setHistory({});
  }, []);

  const getDayProgress = useCallback(
    (dayIndex: number): number => {
      if (!program || !program.days[dayIndex]) return 0;
      const day = program.days[dayIndex];
      const totalItems = day.exercises.length + (day.cardio ? 1 : 0);
      if (totalItems === 0) return 0;

      let completedItems = day.exercises.filter((e) => e.completed).length;
      if (day.cardio?.completed) completedItems++;

      return Math.round((completedItems / totalItems) * 100);
    },
    [program]
  );

  const finishDay = useCallback(
    async (dayIndex: number) => {
      if (!program) return;
      const day = program.days[dayIndex];
      const now = new Date();

      // Map day name to offset from start of week (assuming start_date is a Monday)
      const dayNameToOffset: Record<string, number> = {
        Monday: 0,
        Tuesday: 1,
        Wednesday: 2,
        Thursday: 3,
        Friday: 4,
        Saturday: 5,
        Sunday: 6,
      };

      // Calculate the intended date based on program start_date + day offset
      // start_date is YYYY-MM-DD format (assumed to be the Monday of the week)
      const startDate = new Date(program.start_date);
      const offset = dayNameToOffset[day.day] ?? dayIndex; // Fallback to index if name not found
      startDate.setDate(startDate.getDate() + offset);
      const dateKey = startDate.toISOString().split("T")[0]; // YYYY-MM-DD

      const log = {
        id: Crypto.randomUUID(),
        date: dateKey,
        dayName: day.day,
        dayType: day.type,
        programDayIndex: dayIndex,
        exercises: day.exercises.filter((e) => e.completed),
        cardio: day.cardio,
        completedAt: now.toISOString(),
      };

      setHistory((prev) => ({
        ...prev,
        [dateKey]: log, // Overwrite if multiple times a day? Or Use an array?
        // Implementing "One log per day" for simplicity as per "Calendar" view requirements usually.
        // If they workout twice, it updates the day's entry.
      }));
    },
    [program]
  );

  return (
    <WorkoutContext.Provider
      value={{
        program,
        history,
        isLoading,
        importProgram,
        exportProgram,
        updateExercise,
        updateCardioCompleted,
        clearProgram,
        getDayProgress,
        finishDay,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkout() {
  const context = useContext(WorkoutContext);
  if (context === undefined) {
    throw new Error("useWorkout must be used within a WorkoutProvider");
  }
  return context;
}
