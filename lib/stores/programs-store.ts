import { create } from 'zustand';
import type { Program, ProgramWithWorkouts, CreateProgramInput } from '../types';
import {
  getAllProgramsWithWorkoutCounts,
  getProgramById,
  getProgramWithWorkouts,
  createProgram,
  updateProgram,
  deleteProgram,
} from '../database/queries';

type ProgramWithCount = Program & { workout_count: number };

interface ProgramsState {
  programs: ProgramWithCount[];
  isLoading: boolean;
  error: string | null;

  // Actions
  loadPrograms: () => Promise<void>;
  getProgramWithWorkouts: (id: number) => Promise<ProgramWithWorkouts | null>;
  addProgram: (input: CreateProgramInput) => Promise<number>;
  updateProgram: (id: number, input: Partial<CreateProgramInput>) => Promise<void>;
  deleteProgram: (id: number) => Promise<void>;
  getActivePrograms: () => ProgramWithCount[];
}

export const useProgramsStore = create<ProgramsState>((set, get) => ({
  programs: [],
  isLoading: false,
  error: null,

  loadPrograms: async () => {
    set({ isLoading: true, error: null });
    try {
      const programs = await getAllProgramsWithWorkoutCounts();
      set({ programs, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  getProgramWithWorkouts: async (id: number) => {
    try {
      const program = await getProgramWithWorkouts(id);
      return program;
    } catch (error) {
      set({ error: (error as Error).message });
      return null;
    }
  },

  addProgram: async (input: CreateProgramInput) => {
    try {
      const id = await createProgram(input);
      await get().loadPrograms();
      return id;
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  updateProgram: async (id: number, input: Partial<CreateProgramInput>) => {
    try {
      await updateProgram(id, input);
      await get().loadPrograms();
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  deleteProgram: async (id: number) => {
    try {
      await deleteProgram(id);
      set({ programs: get().programs.filter((p) => p.id !== id) });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  getActivePrograms: () => {
    return get().programs.filter((p) => p.is_active === 1);
  },
}));
