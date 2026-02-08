import { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, Pressable, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { getExerciseById } from '@/lib/database/queries';
import { useExercisesStore } from '@/lib/stores/exercises-store';
import type { Exercise } from '@/lib/types';

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { deleteExercise } = useExercisesStore();

  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'icon');

  useEffect(() => {
    loadExercise();
  }, [id]);

  const loadExercise = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const ex = await getExerciseById(parseInt(id));
      setExercise(ex);
    } catch (error) {
      console.error('Failed to load exercise:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = () => {
    if (!exercise || exercise.is_custom !== 1) return;

    Alert.alert(
      'Delete Exercise',
      `Are you sure you want to delete "${exercise.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteExercise(exercise.id);
              router.back();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete exercise');
            }
          },
        },
      ]
    );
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

  if (!exercise) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ThemedText>Exercise not found</ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText type="title">{exercise.name}</ThemedText>
          {exercise.is_custom === 1 && (
            <View style={[styles.badge, { backgroundColor: tintColor }]}>
              <ThemedText style={styles.badgeText}>Custom</ThemedText>
            </View>
          )}
        </View>

        {/* Details */}
        <View style={styles.section}>
          <DetailRow label="Category" value={exercise.category} />
          {exercise.equipment && (
            <DetailRow label="Equipment" value={exercise.equipment} />
          )}
          {exercise.muscle_group && (
            <DetailRow label="Muscle Group" value={exercise.muscle_group} />
          )}
        </View>

        {exercise.notes && (
          <View style={styles.section}>
            <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
              Notes
            </ThemedText>
            <ThemedText style={styles.notes}>{exercise.notes}</ThemedText>
          </View>
        )}

        {/* Actions */}
        {exercise.is_custom === 1 && (
          <View style={styles.actions}>
            <Pressable
              onPress={handleDelete}
              style={({ pressed }) => [
                styles.deleteButton,
                { borderColor },
                pressed && styles.deleteButtonPressed,
              ]}
            >
              <ThemedText style={styles.deleteButtonText}>
                Delete Exercise
              </ThemedText>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <ThemedText style={styles.detailLabel}>{label}</ThemedText>
      <ThemedText type="defaultSemiBold" style={styles.detailValue}>
        {value}
      </ThemedText>
    </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  detailLabel: {
    fontSize: 14,
    opacity: 0.7,
  },
  detailValue: {
    fontSize: 14,
    textTransform: 'capitalize',
  },
  notes: {
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    marginTop: 16,
  },
  deleteButton: {
    borderWidth: 1,
    borderColor: '#ff3b30',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  deleteButtonPressed: {
    opacity: 0.7,
  },
  deleteButtonText: {
    color: '#ff3b30',
    fontWeight: '600',
  },
});
