import { useState } from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { ThemedText } from './themed-text';
import { SessionSetList } from './session-set-list';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { Exercise, SessionSet } from '@/lib/types';

interface SessionExerciseCardProps {
  exercise: Exercise;
  sets: SessionSet[];
  onUpdateSet?: (setId: number, updates: {
    actual_reps: number;
    actual_weight: number;
    completed?: boolean;
  }) => void;
  previousSets?: SessionSet[];
}

export function SessionExerciseCard({
  exercise,
  sets,
  onUpdateSet,
  previousSets,
}: SessionExerciseCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const borderColor = useThemeColor({}, 'icon');
  const backgroundColor = useThemeColor({ light: '#f5f5f5', dark: '#1a1a1a' }, 'background');

  const completedSets = sets.filter((s) => s.completed).length;
  const totalSets = sets.length;

  return (
    <View style={[styles.container, { borderColor, backgroundColor }]}>
      {/* Header */}
      <Pressable
        onPress={() => setIsExpanded(!isExpanded)}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <ThemedText type="defaultSemiBold" style={styles.exerciseName}>
            {exercise.name}
          </ThemedText>
          <View style={styles.metadata}>
            <View style={styles.badge}>
              <ThemedText style={styles.badgeText}>{exercise.category}</ThemedText>
            </View>
            <ThemedText style={styles.progress}>
              {completedSets}/{totalSets} sets
            </ThemedText>
          </View>
        </View>
        <ThemedText style={[styles.chevron, isExpanded && styles.chevronExpanded]}>
          ›
        </ThemedText>
      </Pressable>

      {/* Sets */}
      {isExpanded && (
        <View style={styles.setsContainer}>
          <SessionSetList
            sets={sets}
            onUpdateSet={onUpdateSet}
            previousSets={previousSets}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    marginHorizontal: 16,
    marginVertical: 6,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  headerContent: {
    flex: 1,
    gap: 8,
  },
  exerciseName: {
    fontSize: 18,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  badge: {
    backgroundColor: '#0a7ea4',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  progress: {
    fontSize: 13,
    opacity: 0.7,
    fontWeight: '600',
  },
  chevron: {
    fontSize: 32,
    opacity: 0.5,
    transform: [{ rotate: '90deg' }],
  },
  chevronExpanded: {
    transform: [{ rotate: '270deg' }],
  },
  setsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});
