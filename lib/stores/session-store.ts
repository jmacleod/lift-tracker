import { create } from 'zustand';
import type { WorkoutSession, SessionWithDetails, UpdateSessionSetInput } from '../types';
import {
  startSessionFromProgramWorkout,
  getInProgressSession,
  getSessionWithDetails,
  updateSessionSet,
  completeWorkoutSession,
  deleteWorkoutSession,
  updateProgramNextWorkout,
  getProgramWorkoutsByProgram,
} from '../database/queries';

interface SessionState {
  activeSession: SessionWithDetails | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  loadActiveSession: () => Promise<void>;
  startSession: (programWorkoutId: number) => Promise<number>;
  updateSet: (setId: number, input: UpdateSessionSetInput) => Promise<void>;
  completeSession: (notes?: string) => Promise<void>;
  cancelSession: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  activeSession: null,
  isLoading: false,
  error: null,

  loadActiveSession: async () => {
    set({ isLoading: true, error: null });
    try {
      const inProgressSession = await getInProgressSession();
      if (inProgressSession) {
        const sessionDetails = await getSessionWithDetails(inProgressSession.id);
        set({ activeSession: sessionDetails, isLoading: false });
      } else {
        set({ activeSession: null, isLoading: false });
      }
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  startSession: async (programWorkoutId: number) => {
    set({ isLoading: true, error: null });
    try {
      // Create session and pre-populate from program workout
      const sessionId = await startSessionFromProgramWorkout(programWorkoutId);

      // Load the full session details
      const sessionDetails = await getSessionWithDetails(sessionId);
      set({ activeSession: sessionDetails, isLoading: false });

      return sessionId;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  updateSet: async (setId: number, input: UpdateSessionSetInput) => {
    try {
      await updateSessionSet(setId, input);

      // Refresh the session to get updated data
      await get().refreshSession();
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  completeSession: async (notes?: string) => {
    const session = get().activeSession;
    if (!session) return;

    try {
      // Complete the session
      await completeWorkoutSession(session.id, notes);

      // Update the program's next workout
      const programId = session.program.id;
      const workouts = await getProgramWorkoutsByProgram(programId);

      if (workouts.length > 0) {
        // Find current workout index
        const currentIndex = workouts.findIndex(w => w.id === session.program_workout.id);

        // Get next workout (cycle back to first if at end)
        const nextIndex = (currentIndex + 1) % workouts.length;
        const nextWorkout = workouts[nextIndex];

        await updateProgramNextWorkout(programId, nextWorkout.id);
      }

      // Clear active session
      set({ activeSession: null });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  cancelSession: async () => {
    const session = get().activeSession;
    if (!session) return;

    try {
      await deleteWorkoutSession(session.id);
      set({ activeSession: null });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  refreshSession: async () => {
    const session = get().activeSession;
    if (!session) return;

    try {
      const updated = await getSessionWithDetails(session.id);
      set({ activeSession: updated });
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },
}));
