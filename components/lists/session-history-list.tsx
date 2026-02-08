import { StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { ThemedText } from '../themed-text';
import { SessionSummaryCard } from '../session-summary-card';
import type { SessionWithDetails } from '@/lib/types';

interface SessionHistoryListProps {
  sessions: SessionWithDetails[];
  onSessionPress: (session: SessionWithDetails) => void;
}

export function SessionHistoryList({ sessions, onSessionPress }: SessionHistoryListProps) {
  if (sessions.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <ThemedText style={styles.emptyText}>No workout history yet</ThemedText>
        <ThemedText style={styles.emptySubtext}>
          Complete your first workout to see it here
        </ThemedText>
      </View>
    );
  }

  return (
    <FlashList
      data={sessions}
      renderItem={({ item }) => {
        // Calculate summary statistics
        const exerciseCount = item.exercises.length;
        const setCount = item.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
        const completedSetCount = item.exercises.reduce(
          (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
          0
        );
        const totalVolume = item.exercises.reduce(
          (sum, ex) =>
            sum +
            ex.sets.reduce((setSum, set) => {
              if (set.completed) {
                return setSum + set.actual_reps * set.actual_weight;
              }
              return setSum;
            }, 0),
          0
        );

        return (
          <SessionSummaryCard
            session={item}
            program={item.program}
            programWorkout={item.program_workout}
            exerciseCount={exerciseCount}
            setCount={setCount}
            completedSetCount={completedSetCount}
            totalVolume={totalVolume}
            onPress={() => onSessionPress(item)}
          />
        );
      }}
      estimatedItemSize={160}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={styles.listContent}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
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
});
