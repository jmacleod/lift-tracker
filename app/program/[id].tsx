import { Button } from '@/components/forms/button';
import { TextInput } from '@/components/forms/text-input';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import {
  createProgramWorkout
} from '@/lib/database/queries';
import { useProgramsStore } from '@/lib/stores/programs-store';
import type { ProgramWorkout } from '@/lib/types';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

export default function ProgramDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isCreateMode = id === 'create';

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [workouts, setWorkouts] = useState<ProgramWorkout[]>([]);
  const [isLoading, setIsLoading] = useState(!isCreateMode);
  const [isSaving, setIsSaving] = useState(false);

  const { getProgramWithWorkouts, addProgram, updateProgram: updateProgramStore, deleteProgram } =
    useProgramsStore();
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'icon');

  useEffect(() => {
    if (!isCreateMode && id) {
      loadProgram();
    }
  }, [id]);

  const loadProgram = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const program = await getProgramWithWorkouts(parseInt(id));
      if (program) {
        setName(program.name);
        setDescription(program.description || '');
        setIsActive(program.is_active === 1);
        setWorkouts(program.workouts || []);
      }
    } catch (error) {
      console.error('Failed to load program:', error);
      Alert.alert('Error', 'Failed to load program');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Program name is required');
      return;
    }

    setIsSaving(true);
    try {
      if (isCreateMode) {
        const programId = await addProgram({
          name: name.trim(),
          description: description.trim() || undefined,
          is_active: isActive,
        });
        Alert.alert('Success', 'Program created successfully', [
          { text: 'OK', onPress: () => router.replace(`/program/${programId}`) },
        ]);
      } else if (id) {
        await updateProgramStore(parseInt(id), {
          name: name.trim(),
          description: description.trim() || undefined,
          is_active: isActive,
        });
        Alert.alert('Success', 'Program updated successfully');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to save program');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (isCreateMode || !id) return;

    Alert.alert(
      'Delete Program',
      `Are you sure you want to delete "${name}"? This will also delete all workouts in this program.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProgram(parseInt(id));
              router.back();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete program');
            }
          },
        },
      ]
    );
  };

  const handleAddWorkout = async () => {
    if (isCreateMode) {
      Alert.alert('Save First', 'Please save the program before adding workouts');
      return;
    }

    if (!id) return;

    try {
      const orderIndex = workouts.length;
      const workoutId = await createProgramWorkout({
        program_id: parseInt(id),
        name: `Workout ${orderIndex + 1}`,
        order_index: orderIndex,
      });
      router.push(`/program/workout/${workoutId}`);
    } catch (error) {
      Alert.alert('Error', 'Failed to create workout');
    }
  };

  const handleWorkoutPress = (workoutId: number) => {
    router.push(`/program/workout/${workoutId}`);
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
        <ThemedText type="title" style={styles.title}>
          {isCreateMode ? 'Create Program' : 'Edit Program'}
        </ThemedText>

        {/* Program Details */}
        <View style={styles.section}>
          <TextInput
            label="Program Name *"
            value={name}
            onChangeText={setName}
            placeholder="e.g., 5x5 Strength Program"
          />

          <TextInput
            label="Description (Optional)"
            value={description}
            onChangeText={setDescription}
            placeholder="What is this program about?"
            multiline
            numberOfLines={3}
          />

          <View style={styles.toggleRow}>
            <ThemedText type="defaultSemiBold">Active Program</ThemedText>
            <Pressable
              onPress={() => setIsActive(!isActive)}
              style={[
                styles.toggle,
                { borderColor },
                isActive && { backgroundColor: "black" },
              ]}
            >
              {!isActive && <View style={styles.toggleIndicatorOff} />}
              {isActive && <View style={styles.toggleIndicatorOn} />}
            </Pressable>
          </View>
        </View>

        {/* Workouts */}
        {!isCreateMode && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedText type="subtitle">Workouts</ThemedText>
              <Pressable
                onPress={handleAddWorkout}
                style={({ pressed }) => [
                  styles.addWorkoutButton,
                  pressed && styles.addWorkoutButtonPressed,
                ]}
              >
                <ThemedText style={styles.addWorkoutButtonText}>
                  + Add Workout
                </ThemedText>
              </Pressable>
            </View>

            {workouts.length === 0 ? (
              <View style={styles.emptyWorkouts}>
                <ThemedText style={styles.emptyText}>
                  No workouts yet
                </ThemedText>
                <ThemedText style={styles.emptySubtext}>
                  Add your first workout to this program
                </ThemedText>
              </View>
            ) : (
              <View style={styles.workoutsList}>
                {workouts.map((workout, index) => (
                  <Pressable
                    key={workout.id}
                    onPress={() => handleWorkoutPress(workout.id)}
                    style={({ pressed }) => [
                      styles.workoutCard,
                      { borderColor },
                      pressed && styles.workoutCardPressed,
                    ]}
                  >
                    <View>
                      <ThemedText type="defaultSemiBold">
                        {workout.name}
                      </ThemedText>
                      {workout.day_of_week !== null && workout.day_of_week !== undefined && (
                        <ThemedText style={styles.dayOfWeek}>
                          {getDayName(workout.day_of_week)}
                        </ThemedText>
                      )}
                    </View>
                    <ThemedText style={styles.chevron}>›</ThemedText>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="Save Program"
            onPress={handleSave}
            loading={isSaving}
            variant="secondary"
          />

          {!isCreateMode && (
            <Button
              title="Delete Program"
              onPress={handleDelete}
              variant="danger"
              style={styles.deleteButton}
            />
          )}
        </View>
      </ScrollView>
    </ThemedView>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  title: {
    marginBottom: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    padding: 2,
    justifyContent: 'center',
  },
  toggleIndicatorOff: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
  },
  toggleIndicatorOn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#fff',
    alignSelf: 'flex-end',
  },
  addWorkoutButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "black",
    borderWidth: 1,
    borderColor: "white",
  },
  addWorkoutButtonPressed: {
    opacity: 0.7,
  },
  addWorkoutButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  emptyWorkouts: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    marginBottom: 4,
    opacity: 0.7,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.5,
  },
  workoutsList: {
    gap: 8,
  },
  workoutCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  workoutCardPressed: {
    opacity: 0.7,
  },
  dayOfWeek: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 2,
  },
  chevron: {
    fontSize: 24,
    opacity: 0.5,
  },
  actions: {
    gap: 12,
    marginTop: 16,
  },
  deleteButton: {
    marginTop: 8,
  },
});
