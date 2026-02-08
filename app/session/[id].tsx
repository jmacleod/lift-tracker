import { Button } from '@/components/forms/button';
import { RestTimer } from '@/components/rest-timer';
import { SessionExerciseCard } from '@/components/session-exercise-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useSessionStore } from '@/lib/stores/session-store';
import { formatElapsedTime } from '@/lib/utils/date-helpers';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

export default function SessionScreen() {
  const params = useLocalSearchParams<{ id: string; readonly?: string }>();
  const { id, readonly } = params;
  const isReadOnly = readonly === 'true';

  const { activeSession, updateSet, completeSession, cancelSession, refreshSession } =
    useSessionStore();
  const [showRestTimer, setShowRestTimer] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const tintColor = useThemeColor({}, 'tint');
  const backgroundColor = useThemeColor({ light: '#fff', dark: '#000' }, 'background');

  useEffect(() => {
    // Refresh session data when screen loads
    refreshSession();

    // Set up interval to update elapsed time
    const interval = setInterval(() => {
      refreshSession();
    }, 60000); // Refresh every minute

    return () => clearInterval(interval);
  }, [id]);

  const handleUpdateSet = async (
    setId: number,
    updates: { actual_reps: number; actual_weight: number; completed?: boolean }
  ) => {
    try {
      await updateSet(setId, updates);
    } catch (error) {
      console.error('Failed to update set:', error);
      Alert.alert('Error', 'Failed to update set');
    }
  };

  const handleCompleteWorkout = () => {
    if (!activeSession) return;

    // Check if all sets are completed
    const totalSets = activeSession.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
    const completedSets = activeSession.exercises.reduce(
      (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
      0
    );

    const message =
      completedSets < totalSets
        ? `You've completed ${completedSets} of ${totalSets} sets. Are you sure you want to finish this workout?`
        : 'Great work! Complete this workout?';

    Alert.alert('Complete Workout', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Complete',
        onPress: async () => {
          setIsCompleting(true);
          try {
            await completeSession();
            Alert.alert('Success', 'Workout completed!', [
              { text: 'OK', onPress: () => router.replace('/') },
            ]);
          } catch (error) {
            Alert.alert('Error', 'Failed to complete workout');
          } finally {
            setIsCompleting(false);
          }
        },
      },
    ]);
  };

  const handleCancelWorkout = () => {
    Alert.alert(
      'Cancel Workout',
      'Are you sure? This will discard all progress from this session.',
      [
        { text: 'Keep Workout', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelSession();
              router.replace('/');
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel workout');
            }
          },
        },
      ]
    );
  };

  if (!activeSession) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ThemedText>Session not found</ThemedText>
        </View>
      </ThemedView>
    );
  }

  const totalSets = activeSession.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
  const completedSets = activeSession.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
    0
  );

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <ThemedText type="title" style={styles.workoutName}>
            {activeSession.program_workout.name}
          </ThemedText>
          <ThemedText style={styles.programName}>{activeSession.program.name}</ThemedText>
          <View style={styles.headerMeta}>
            <ThemedText style={styles.elapsedTime}>
              {formatElapsedTime(activeSession.started_at)}
            </ThemedText>
            <ThemedText style={styles.progress}>
              {completedSets}/{totalSets} sets
            </ThemedText>
          </View>
        </View>

        {/* Rest Timer Button (only in active mode) */}
        {!isReadOnly ? (
          <Pressable
            onPress={() => setShowRestTimer(true)}
            style={({ pressed }) => [
              styles.restTimerButton,
              { borderColor: tintColor },
              pressed && styles.restTimerButtonPressed,
            ]}
          >
            <ThemedText style={[styles.restTimerButtonText, { color: tintColor }]}>
              Rest
            </ThemedText>
          </Pressable>
        ) : null}
      </View>

      {/* Exercises */}
      <ScrollView contentContainerStyle={styles.content}>
        {activeSession.exercises.map((exerciseData) => (
          <SessionExerciseCard
            key={exerciseData.id}
            exercise={exerciseData.exercise}
            sets={exerciseData.sets}
            onUpdateSet={isReadOnly ? undefined : handleUpdateSet}
          />
        ))}

        {/* Actions (only in active mode) */}
        {!isReadOnly ? (
          <View style={styles.actions}>
            <Button
              title="Complete Workout"
              onPress={handleCompleteWorkout}
              loading={isCompleting}
              disabled={completedSets === 0}
              style={{backgroundColor: backgroundColor, borderColor: tintColor, borderWidth: 1}}
            />

            <Button
              title="Cancel Workout"
              onPress={handleCancelWorkout}
              variant="danger"
              style={styles.cancelButton}
            />
          </View>
        ) : null}
      </ScrollView>

      {/* Rest Timer Modal */}
      <Modal
        visible={showRestTimer}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowRestTimer(false)}
      >
        <ThemedView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <ThemedText type="title">Rest Timer</ThemedText>
            <Pressable onPress={() => setShowRestTimer(false)} style={styles.modalClose}>
              <ThemedText style={styles.modalCloseText}>Done</ThemedText>
            </Pressable>
          </View>
          <RestTimer
            initialSeconds={90}
            onComplete={() => setShowRestTimer(false)}
          />
        </ThemedView>
      </Modal>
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
  header: {
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
  },
  headerContent: {
    flex: 1,
    gap: 4,
  },
  workoutName: {
    fontSize: 24,
  },
  programName: {
    fontSize: 14,
    opacity: 0.7,
  },
  headerMeta: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  elapsedTime: {
    fontSize: 14,
    fontWeight: '600',
  },
  progress: {
    fontSize: 14,
    opacity: 0.7,
  },
  restTimerButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
  },
  restTimerButtonPressed: {
    opacity: 0.7,
  },
  restTimerButtonText: {
    fontWeight: '600',
  },
  content: {
    paddingVertical: 16,
    paddingBottom: 32,
  },
  actions: {
    paddingHorizontal: 16,
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    marginTop: 8,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
  },
  modalClose: {
    padding: 8,
  },
  modalCloseText: {
    color: '#0a7ea4',
    fontWeight: '600',
  },
});
