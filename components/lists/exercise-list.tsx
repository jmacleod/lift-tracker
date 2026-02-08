import { StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { ThemedText } from '../themed-text';
import { ExerciseCard } from '../exercise-card';
import type { Exercise } from '@/lib/types';

interface ExerciseListProps {
  exercises: Exercise[];
  onExercisePress: (exercise: Exercise) => void;
}

export function ExerciseList({ exercises, onExercisePress }: ExerciseListProps) {
  if (exercises.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <ThemedText style={styles.emptyText}>No exercises found</ThemedText>
        <ThemedText style={styles.emptySubtext}>
          Try adjusting your filters or search query
        </ThemedText>
      </View>
    );
  }

  return (
    <FlashList
      data={exercises}
      renderItem={({ item }) => (
        <ExerciseCard exercise={item} onPress={() => onExercisePress(item)} />
      )}
      estimatedItemSize={80}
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
