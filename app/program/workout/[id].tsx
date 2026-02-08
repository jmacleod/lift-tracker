import { ExercisePicker } from '@/components/exercise-picker';
import { Button } from '@/components/forms/button';
import { TextInput } from '@/components/forms/text-input';
import { ProgramSetInput } from '@/components/program-set-input';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import {
  createProgramExercise,
  createProgramSet,
  deleteProgramExercise,
  getProgramWorkoutWithExercises,
  updateProgramSet,
  updateProgramWorkout
} from '@/lib/database/queries';
import { useExercisesStore } from '@/lib/stores/exercises-store';
import type { Exercise, ProgramSet, ProgramWorkoutWithExercises } from '@/lib/types';
import { Picker } from '@react-native-picker/picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

interface ExerciseWithSets {
  programExerciseId: number;
  exercise: Exercise;
  sets: ProgramSet[];
}

export default function ProgramWorkoutEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [workout, setWorkout] = useState<ProgramWorkoutWithExercises | null>(null);
  const [name, setName] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState<number | undefined>(undefined);
  const [notes, setNotes] = useState('');
  const [exercisesWithSets, setExercisesWithSets] = useState<ExerciseWithSets[]>([]);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const { exercises, loadExercises } = useExercisesStore();
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'icon');
  const backgroundColor = useThemeColor({ light: '#fff', dark: '#000' }, 'background');
  const textColor = useThemeColor({}, 'text');

  useEffect(() => {
    loadExercises();
    if (id) {
      loadWorkout();
    }
  }, [id]);

  const loadWorkout = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const w = await getProgramWorkoutWithExercises(parseInt(id));
      if (w) {
        setWorkout(w);
        setName(w.name);
        setDayOfWeek(w.day_of_week ?? undefined);
        setNotes(w.notes || '');

        // Convert to exercisesWithSets format
        const exWithSets: ExerciseWithSets[] = w.exercises.map((ex) => ({
          programExerciseId: ex.id,
          exercise: ex.exercise,
          sets: ex.sets,
        }));
        setExercisesWithSets(exWithSets);
      }
    } catch (error) {
      console.error('Failed to load workout:', error);
      Alert.alert('Error', 'Failed to load workout');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!id || !name.trim()) {
      Alert.alert('Error', 'Workout name is required');
      return;
    }

    setIsSaving(true);
    try {
      await updateProgramWorkout(parseInt(id), {
        name: name.trim(),
        day_of_week: dayOfWeek,
        notes: notes.trim() || undefined,
      });
      Alert.alert('Success', 'Workout saved successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save workout');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddExercise = async (exercise: Exercise) => {
    if (!id) return;

    try {
      const orderIndex = exercisesWithSets.length;
      const programExerciseId = await createProgramExercise(
        parseInt(id),
        exercise.id,
        orderIndex
      );

      // Create default set
      const setId = await createProgramSet({
        program_exercise_id: programExerciseId,
        set_number: 1,
        target_reps: 10,
        target_weight: 0,
        rest_seconds: 90,
      });

      const newSet: ProgramSet = {
        id: setId,
        program_exercise_id: programExerciseId,
        set_number: 1,
        target_reps: 10,
        target_weight: 0,
        rest_seconds: 90,
      };

      setExercisesWithSets([
        ...exercisesWithSets,
        {
          programExerciseId,
          exercise,
          sets: [newSet],
        },
      ]);

      setShowExercisePicker(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to add exercise');
    }
  };

  const handleAddSet = async (exerciseIndex: number) => {
    const ex = exercisesWithSets[exerciseIndex];
    const setNumber = ex.sets.length + 1;

    try {
      const setId = await createProgramSet({
        program_exercise_id: ex.programExerciseId,
        set_number: setNumber,
        target_reps: 10,
        target_weight: ex.sets[ex.sets.length - 1]?.target_weight || 0,
        rest_seconds: 90,
      });

      const newSet: ProgramSet = {
        id: setId,
        program_exercise_id: ex.programExerciseId,
        set_number: setNumber,
        target_reps: 10,
        target_weight: ex.sets[ex.sets.length - 1]?.target_weight || 0,
        rest_seconds: 90,
      };

      const updated = [...exercisesWithSets];
      updated[exerciseIndex].sets.push(newSet);
      setExercisesWithSets(updated);
    } catch (error) {
      Alert.alert('Error', 'Failed to add set');
    }
  };

  const handleUpdateSet = async (
    exerciseIndex: number,
    setIndex: number,
    field: 'reps' | 'weight' | 'rest',
    value: number
  ) => {
    const ex = exercisesWithSets[exerciseIndex];
    const set = ex.sets[setIndex];

    const updates: any = {};
    if (field === 'reps') updates.target_reps = value;
    if (field === 'weight') updates.target_weight = value;
    if (field === 'rest') updates.rest_seconds = value;

    try {
      await updateProgramSet(set.id, updates);

      const updated = [...exercisesWithSets];
      updated[exerciseIndex].sets[setIndex] = { ...set, ...updates };
      setExercisesWithSets(updated);
    } catch (error) {
      console.error('Failed to update set:', error);
    }
  };

  const handleRemoveExercise = async (exerciseIndex: number) => {
    const ex = exercisesWithSets[exerciseIndex];

    Alert.alert(
      'Remove Exercise',
      `Remove ${ex.exercise.name} from this workout?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProgramExercise(ex.programExerciseId);
              const updated = exercisesWithSets.filter((_, i) => i !== exerciseIndex);
              setExercisesWithSets(updated);
            } catch (error) {
              Alert.alert('Error', 'Failed to remove exercise');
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

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText type="title" style={styles.title}>
          Edit Workout
        </ThemedText>

        {/* Workout Details */}
        <View style={styles.section}>
          <TextInput
            label="Workout Name *"
            value={name}
            onChangeText={setName}
            placeholder="e.g., Leg Day"
          />

          <View style={styles.field}>
            <ThemedText type="defaultSemiBold" style={styles.label}>
              Day of Week (Optional)
            </ThemedText>
            <View style={[styles.pickerContainer, { borderColor, backgroundColor }]}>
              <Picker
                selectedValue={dayOfWeek}
                onValueChange={setDayOfWeek}
                style={[styles.picker, { color: textColor }]}
              >
                <Picker.Item label="No specific day" value={undefined} />
                <Picker.Item label="Monday" value={1} />
                <Picker.Item label="Tuesday" value={2} />
                <Picker.Item label="Wednesday" value={3} />
                <Picker.Item label="Thursday" value={4} />
                <Picker.Item label="Friday" value={5} />
                <Picker.Item label="Saturday" value={6} />
                <Picker.Item label="Sunday" value={0} />
              </Picker>
            </View>
          </View>
        </View>

        {/* Exercises */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle">Exercises</ThemedText>
            <Pressable
              onPress={() => setShowExercisePicker(true)}
              style={({ pressed }) => [
                styles.addButton,
                { backgroundColor: backgroundColor },
                { borderColor: tintColor, borderWidth: 1 },
                pressed && styles.addButtonPressed,
              ]}
            >
              <ThemedText style={styles.addButtonText}>+ Add Exercise</ThemedText>
            </Pressable>
          </View>

          {exercisesWithSets.length === 0 ? (
            <View style={styles.emptyExercises}>
              <ThemedText style={styles.emptyText}>No exercises yet</ThemedText>
              <ThemedText style={styles.emptySubtext}>
                Add exercises to this workout
              </ThemedText>
            </View>
          ) : (
            exercisesWithSets.map((ex, exIndex) => (
              <View key={ex.programExerciseId} style={styles.exerciseBlock}>
                <View style={styles.exerciseHeader}>
                  <ThemedText type="defaultSemiBold" style={styles.exerciseName}>
                    {ex.exercise.name}
                  </ThemedText>
                  <Pressable onPress={() => handleRemoveExercise(exIndex)}>
                    <ThemedText style={styles.removeButton}>Remove</ThemedText>
                  </Pressable>
                </View>

                {ex.sets.map((set, setIndex) => (
                  <ProgramSetInput
                    key={set.id}
                    setNumber={set.set_number}
                    targetReps={set.target_reps}
                    targetWeight={set.target_weight}
                    restSeconds={set.rest_seconds}
                    onChangeReps={(v) => handleUpdateSet(exIndex, setIndex, 'reps', v)}
                    onChangeWeight={(v) => handleUpdateSet(exIndex, setIndex, 'weight', v)}
                    onChangeRest={(v) => handleUpdateSet(exIndex, setIndex, 'rest', v)}
                  />
                ))}

                <Button
                  title="+ Add Set"
                  onPress={() => handleAddSet(exIndex)}
                  variant="secondary"
                  style={styles.addSetButton}
                />
              </View>
            ))
          )}
        </View>

        {/* Save Button */}
        <Button title="Save Workout" onPress={handleSave} loading={isSaving} style={{backgroundColor: backgroundColor, borderColor: tintColor, borderWidth: 1}} />
      </ScrollView>

      <ExercisePicker
        visible={showExercisePicker}
        exercises={exercises}
        onSelect={handleAddExercise}
        onClose={() => setShowExercisePicker(false)}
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
  field: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 12,
  },
  picker: {
    height: 56,
  },
  addButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addButtonPressed: {
    opacity: 0.7,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  emptyExercises: {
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
  exerciseBlock: {
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(128, 128, 128, 0.05)',
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  exerciseName: {
    fontSize: 18,
  },
  removeButton: {
    color: '#ff3b30',
    fontWeight: '600',
  },
  addSetButton: {
    marginTop: 8,
  },
});
