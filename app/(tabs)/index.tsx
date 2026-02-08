import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WorkoutSelector } from '@/components/workout-selector';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useProgramsStore } from '@/lib/stores/programs-store';
import { useSessionStore } from '@/lib/stores/session-store';
import type { Program, ProgramWorkout } from '@/lib/types';
import { formatElapsedTime } from '@/lib/utils/date-helpers';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

interface WorkoutOption {
  program: Program;
  workout: ProgramWorkout;
  isNext: boolean;
}

export default function HomeScreen() {
  const { activeSession, loadActiveSession, startSession } = useSessionStore();
  const { programs, loadPrograms, getProgramWithWorkouts } = useProgramsStore();
  const [workoutOptions, setWorkoutOptions] = useState<WorkoutOption[]>([]);
  const [showWorkoutSelector, setShowWorkoutSelector] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const tintColor = useThemeColor({}, 'tint');

  useEffect(() => {
    initialize();
  }, []);

  const initialize = async () => {
    setIsLoading(true);
    await Promise.all([loadActiveSession(), loadPrograms()]);
    setIsLoading(false);
  };

  useEffect(() => {
    loadWorkoutOptions();
  }, [programs]);

  const loadWorkoutOptions = async () => {
    const options: WorkoutOption[] = [];

    for (const program of programs.filter((p) => p.is_active === 1)) {
      const fullProgram = await getProgramWithWorkouts(program.id);
      if (fullProgram && fullProgram.workouts.length > 0) {
        for (const workout of fullProgram.workouts) {
          options.push({
            program: fullProgram,
            workout,
            isNext: fullProgram.next_workout_id === workout.id,
          });
        }
      }
    }

    setWorkoutOptions(options);
  };

  const handleStartWorkout = async (programWorkoutId: number) => {
    try {
      const sessionId = await startSession(programWorkoutId);
      router.push(`/session/${sessionId}`);
    } catch (error) {
      console.error('Failed to start session:', error);
    }
  };

  const handleQuickStart = () => {
    // Find the first "next" workout
    const nextWorkout = workoutOptions.find((opt) => opt.isNext);
    if (nextWorkout) {
      handleStartWorkout(nextWorkout.workout.id);
    } else if (workoutOptions.length > 0) {
      // If no next workout, start the first one
      handleStartWorkout(workoutOptions[0].workout.id);
    } else {
      // Show selector if no options
      setShowWorkoutSelector(true);
    }
  };

  const handleContinueSession = () => {
    if (activeSession) {
      router.push(`/session/${activeSession.id}`);
    }
  };

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ThemedText>Loading...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText type="title">Lift Tracker</ThemedText>
        </View>

        {/* Active Session */}
        {activeSession ? (
          <View style={styles.activeSessionContainer}>
            <View style={styles.activeSessionHeader}>
              <View>
                <ThemedText type="subtitle">Active Workout</ThemedText>
                <ThemedText style={styles.sessionInfo}>
                  {activeSession.program_workout.name}
                </ThemedText>
                <ThemedText style={styles.sessionMeta}>
                  {activeSession.program.name} • {formatElapsedTime(activeSession.started_at)}
                </ThemedText>
              </View>
            </View>

            <View style={styles.sessionProgress}>
              {activeSession.exercises.map((ex) => {
                const completedSets = ex.sets.filter((s) => s.completed).length;
                const totalSets = ex.sets.length;
                return (
                  <View key={ex.id} style={styles.exerciseProgress}>
                    <ThemedText style={styles.exerciseProgressName} numberOfLines={1}>
                      {ex.exercise.name}
                    </ThemedText>
                    <ThemedText style={styles.exerciseProgressSets}>
                      {completedSets}/{totalSets}
                    </ThemedText>
                  </View>
                );
              })}
            </View>

            <Pressable
              onPress={handleContinueSession}
              style={({ pressed }) => [
                styles.button,
                { borderColor: tintColor, borderWidth: 1 },
                pressed && styles.buttonPressed,
              ]}
            >
              <ThemedText style={styles.buttonText}>Continue Workout</ThemedText>
            </Pressable>
          </View>
        ) : (
          /* No Active Session - Start Workout */
          <View style={styles.startContainer}>
            <ThemedText type="subtitle" style={styles.startTitle}>
              Ready to Train?
            </ThemedText>

            {workoutOptions.length === 0 ? (
              <View style={styles.emptyState}>
                <ThemedText style={styles.emptyText}>No active programs</ThemedText>
                <ThemedText style={styles.emptySubtext}>
                  Create a program and add workouts to get started
                </ThemedText>
                <Pressable
                  onPress={() => router.push('/programs' as any)}
                  style={({ pressed }) => [
                    styles.button,
                    { backgroundColor: tintColor },
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <ThemedText style={styles.buttonText}>Go to Programs</ThemedText>
                </Pressable>
              </View>
            ) : (
              <>
                {/* Next Workouts */}
                {workoutOptions.filter((opt) => opt.isNext).map((opt) => (
                  <View key={opt.workout.id} style={styles.nextWorkoutCard}>
                    <View>
                      <ThemedText type="defaultSemiBold" style={styles.nextWorkoutName}>
                        {opt.workout.name}
                      </ThemedText>
                      <ThemedText style={styles.nextWorkoutProgram}>
                        {opt.program.name}
                      </ThemedText>
                    </View>
                    <Pressable
                      onPress={() => handleStartWorkout(opt.workout.id)}
                      style={({ pressed }) => [
                        styles.startButton,
                        { borderColor: tintColor, borderWidth: 1 },
                        pressed && styles.buttonPressed,
                      ]}
                    >
                      <ThemedText style={styles.startButtonText}>Start</ThemedText>
                    </Pressable>
                  </View>
                ))}

                {/* Quick Start / Choose Workout */}
                <View style={styles.actions}>
                  {workoutOptions.some((opt) => opt.isNext) && (
                    <Pressable
                      onPress={handleQuickStart}
                      style={({ pressed }) => [
                        styles.button,
                        { borderColor: tintColor, borderWidth: 1 },
                        pressed && styles.buttonPressed,
                      ]}
                    >
                      <ThemedText style={styles.buttonText}>Quick Start</ThemedText>
                    </Pressable>
                  )}

                  <Pressable
                    onPress={() => setShowWorkoutSelector(true)}
                    style={({ pressed }) => [
                      styles.button,
                      styles.secondaryButton,
                      pressed && styles.buttonPressed,
                    ]}
                  >
                    <ThemedText style={[styles.buttonText, { color: tintColor }]}>
                      Choose Workout
                    </ThemedText>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        )}
      </ScrollView>

      <WorkoutSelector
        visible={showWorkoutSelector}
        options={workoutOptions}
        onSelect={handleStartWorkout}
        onClose={() => setShowWorkoutSelector(false)}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  header: {
    paddingTop: 44,
    paddingBottom: 24,
  },
  activeSessionContainer: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: 'rgba(10, 126, 164, 0.1)',
    gap: 16,
  },
  activeSessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  sessionInfo: {
    fontSize: 18,
    marginTop: 4,
  },
  sessionMeta: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
  },
  sessionProgress: {
    gap: 8,
  },
  exerciseProgress: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  exerciseProgressName: {
    flex: 1,
    fontSize: 14,
  },
  exerciseProgressSets: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.7,
  },
  startContainer: {
    gap: 20,
  },
  startTitle: {
    marginBottom: 8,
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.6,
    textAlign: 'center',
  },
  nextWorkoutCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
  },
  nextWorkoutName: {
    fontSize: 16,
  },
  nextWorkoutProgram: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
  },
  startButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  startButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
  button: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#0a7ea4',
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
