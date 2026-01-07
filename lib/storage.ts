import { WorkoutHistory, WorkoutProgram } from "@/types/workout";
import AsyncStorage from "@react-native-async-storage/async-storage";

const WORKOUT_STORAGE_KEY = "@fitness_app_workout_program";
const HISTORY_STORAGE_KEY = "@fitness_app_workout_history";

// --- PROGRAM ---

export async function saveWorkoutProgram(
  program: WorkoutProgram
): Promise<void> {
  try {
    const jsonValue = JSON.stringify(program);
    await AsyncStorage.setItem(WORKOUT_STORAGE_KEY, jsonValue);
  } catch (error) {
    console.error("Error saving workout program:", error);
    throw error;
  }
}

export async function loadWorkoutProgram(): Promise<WorkoutProgram | null> {
  try {
    const jsonValue = await AsyncStorage.getItem(WORKOUT_STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error("Error loading workout program:", error);
    return null;
  }
}

export async function clearWorkoutProgram(): Promise<void> {
  try {
    await AsyncStorage.removeItem(WORKOUT_STORAGE_KEY);
  } catch (error) {
    console.error("Error clearing workout program:", error);
    throw error;
  }
}

// --- HISTORY ---

export async function saveWorkoutHistory(
  history: WorkoutHistory
): Promise<void> {
  try {
    const jsonValue = JSON.stringify(history);
    await AsyncStorage.setItem(HISTORY_STORAGE_KEY, jsonValue);
  } catch (error) {
    console.error("Error saving workout history:", error);
    throw error;
  }
}

export async function loadWorkoutHistory(): Promise<WorkoutHistory> {
  try {
    const jsonValue = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : {};
  } catch (error) {
    console.error("Error loading workout history:", error);
    return {};
  }
}

export async function clearWorkoutHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch (error) {
    console.error("Error clearing workout history:", error);
    throw error;
  }
}
