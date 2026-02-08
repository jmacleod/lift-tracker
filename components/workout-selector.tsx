import { StyleSheet, View, Pressable, ScrollView, Modal } from 'react-native';
import { ThemedView } from './themed-view';
import { ThemedText } from './themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { Program, ProgramWorkout } from '@/lib/types';

interface WorkoutOption {
  program: Program;
  workout: ProgramWorkout;
  isNext: boolean;
}

interface WorkoutSelectorProps {
  visible: boolean;
  options: WorkoutOption[];
  onSelect: (programWorkoutId: number) => void;
  onClose: () => void;
}

export function WorkoutSelector({
  visible,
  options,
  onSelect,
  onClose,
}: WorkoutSelectorProps) {
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'icon');

  const handleSelect = (workoutId: number) => {
    onSelect(workoutId);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <ThemedView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText type="title">Select Workout</ThemedText>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <ThemedText style={styles.closeButtonText}>Cancel</ThemedText>
          </Pressable>
        </View>

        {/* Options */}
        <ScrollView contentContainerStyle={styles.content}>
          {options.length === 0 ? (
            <View style={styles.emptyContainer}>
              <ThemedText style={styles.emptyText}>No workouts available</ThemedText>
              <ThemedText style={styles.emptySubtext}>
                Create a program with workouts to get started
              </ThemedText>
            </View>
          ) : (
            options.map(({ program, workout, isNext }) => (
              <Pressable
                key={workout.id}
                onPress={() => handleSelect(workout.id)}
                style={({ pressed }) => [
                  styles.option,
                  { borderColor },
                  isNext && { borderColor: tintColor, borderWidth: 2 },
                  pressed && styles.optionPressed,
                ]}
              >
                <View style={styles.optionContent}>
                  <View style={styles.optionHeader}>
                    <ThemedText type="defaultSemiBold" style={styles.workoutName}>
                      {workout.name}
                    </ThemedText>
                    {isNext && (
                      <View style={[styles.nextBadge, { backgroundColor: tintColor }]}>
                        <ThemedText style={styles.nextBadgeText}>Next</ThemedText>
                      </View>
                    )}
                  </View>
                  <ThemedText style={styles.programName}>{program.name}</ThemedText>
                  {workout.day_of_week !== null && workout.day_of_week !== undefined && (
                    <ThemedText style={styles.dayOfWeek}>
                      {getDayName(workout.day_of_week)}
                    </ThemedText>
                  )}
                </View>
                <ThemedText style={styles.chevron}>›</ThemedText>
              </Pressable>
            ))
          )}
        </ScrollView>
      </ThemedView>
    </Modal>
  );
}

function getDayName(day: number): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[day] || '';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    color: '#0a7ea4',
    fontWeight: '600',
  },
  content: {
    padding: 16,
  },
  emptyContainer: {
    padding: 48,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.6,
    textAlign: 'center',
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  optionPressed: {
    opacity: 0.7,
  },
  optionContent: {
    flex: 1,
    gap: 4,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  workoutName: {
    fontSize: 16,
  },
  nextBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  nextBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  programName: {
    fontSize: 14,
    opacity: 0.7,
  },
  dayOfWeek: {
    fontSize: 12,
    opacity: 0.5,
  },
  chevron: {
    fontSize: 24,
    opacity: 0.5,
  },
});
