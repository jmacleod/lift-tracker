import type { SessionSet } from '@/lib/types';
import { StyleSheet, View } from 'react-native';
import { SessionSetInput } from './session-set-input';
import { ThemedText } from './themed-text';

interface SessionSetListProps {
  sets: SessionSet[];
  onUpdateSet?: (setId: number, updates: {
    actual_reps: number;
    actual_weight: number;
    completed?: boolean;
  }) => void;
  previousSets?: SessionSet[];
}

export function SessionSetList({
  sets,
  onUpdateSet,
  previousSets = [],
}: SessionSetListProps) {
  if (sets.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <ThemedText style={styles.emptyText}>No sets</ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {sets.map((set, index) => {
        // Find previous set with same set number from previous session
        const previousSet = previousSets.find(
          (ps) => ps.set_number === set.set_number
        );

        return (
          <SessionSetInput
            key={set.id}
            set={set}
            onUpdate={onUpdateSet ? (updates) => onUpdateSet(set.id, updates) : undefined}
            previousSet={
              previousSet
                ? {
                    actual_reps: previousSet.actual_reps,
                    actual_weight: previousSet.actual_weight,
                  }
                : undefined
            }
          />
        );
      })}

      {/* Summary */}
      <View style={styles.summary}>
        <ThemedText style={styles.summaryText}>
          {sets.filter((s) => s.completed).length} / {sets.length} sets completed
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    opacity: 0.5,
  },
  summary: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  summaryText: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.7,
  },
});
