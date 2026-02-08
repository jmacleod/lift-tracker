import { create } from 'zustand';
import type { Exercise, CreateExerciseInput } from '../types';
import {
  getAllExercises,
  getExercisesByCategory,
  searchExercises,
  createExercise,
  updateExercise,
  deleteExercise,
} from '../database/queries';

interface ExercisesState {
  exercises: Exercise[];
  isLoading: boolean;
  error: string | null;

  // Actions
  loadExercises: () => Promise<void>;
  searchExercises: (query: string) => Promise<Exercise[]>;
  filterByCategory: (category: string) => Promise<Exercise[]>;
  addExercise: (input: CreateExerciseInput) => Promise<number>;
  updateExercise: (id: number, input: Partial<CreateExerciseInput>) => Promise<void>;
  deleteExercise: (id: number) => Promise<void>;
}

export const useExercisesStore = create<ExercisesState>((set, get) => ({
  exercises: [],
  isLoading: false,
  error: null,

  loadExercises: async () => {
    set({ isLoading: true, error: null });
    try {
      const exercises = await getAllExercises();
      set({ exercises, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  searchExercises: async (query: string) => {
    if (!query.trim()) {
      return get().exercises;
    }
    try {
      const results = await searchExercises(query);
      return results;
    } catch (error) {
      set({ error: (error as Error).message });
      return [];
    }
  },

  filterByCategory: async (category: string) => {
    try {
      const results = await getExercisesByCategory(category);
      return results;
    } catch (error) {
      set({ error: (error as Error).message });
      return [];
    }
  },

  addExercise: async (input: CreateExerciseInput) => {
    try {
      const id = await createExercise(input);
      // Reload exercises to include the new one
      await get().loadExercises();
      return id;
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  updateExercise: async (id: number, input: Partial<CreateExerciseInput>) => {
    try {
      await updateExercise(id, input);
      // Reload exercises to reflect the update
      await get().loadExercises();
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  deleteExercise: async (id: number) => {
    try {
      await deleteExercise(id);
      // Remove from local state
      set({ exercises: get().exercises.filter((ex) => ex.id !== id) });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },
}));
