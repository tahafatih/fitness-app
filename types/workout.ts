// Workout Program Types

export interface CardioInfo {
  duration_min: number;
  incline: number;
  completed?: boolean;
}

export interface SetLog {
  reps: number | string;
  weight: number;
  completed: boolean;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: number | string; // "Max" for exercises like Plank
  target_weight_kg: number;
  note?: string;
  actual_sets?: number;
  actual_weight_kg?: number;
  actual_reps?: number | string;
  completed?: boolean;
  logs?: SetLog[];
}

export interface WorkoutDay {
  day: string;
  type: "PUSH" | "PULL" | "LEGS" | "UPPER" | "LOWER" | string;
  exercises: Exercise[];
  cardio?: CardioInfo;
}

export interface WorkoutGoals {
  focus: string;
  cardio_goal_min: number;
}

export interface WorkoutProgram {
  user: string;
  week_number: number;
  start_date: string;
  program_type: string;
  goals: WorkoutGoals;
  days: WorkoutDay[];
}

// History Types
export interface WorkoutLog {
  id: string; // UUID
  date: string; // YYYY-MM-DD
  dayName: string; // "Monday", etc.
  dayType: string; // "PUSH", "PULL", etc.
  programDayIndex: number;
  exercises: Exercise[];
  cardio?: CardioInfo;
  completedAt: string; // ISO Timestamp
}

export type WorkoutHistory = Record<string, WorkoutLog>; // Key: YYYY-MM-DD
