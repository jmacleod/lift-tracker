import { useState } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useExercisesStore } from '@/lib/stores/exercises-store';
import { validateFormData, ExerciseSchema } from '@/lib/utils/validation';
import { EXERCISE_CATEGORIES, EQUIPMENT_TYPES, MUSCLE_GROUPS } from '@/constants/categories';
import type { CreateExerciseInput } from '@/lib/types';

export default function CreateExerciseScreen() {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('chest');
  const [equipment, setEquipment] = useState('barbell');
  const [muscleGroup, setMuscleGroup] = useState('pectorals');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { addExercise } = useExercisesStore();
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'icon');
  const backgroundColor = useThemeColor({ light: '#fff', dark: '#000' }, 'background');
  const textColor = useThemeColor({}, 'text');

  const handleSubmit = async () => {
    const formData: CreateExerciseInput = {
      name: name.trim(),
      category,
      equipment: equipment || undefined,
      muscle_group: muscleGroup || undefined,
      notes: notes.trim() || undefined,
    };

    const validation = validateFormData(ExerciseSchema, formData);

    if (!validation.success) {
      setErrors(validation.errors || {});
      return;
    }

    setIsSubmitting(true);
    try {
      await addExercise(formData);
      Alert.alert('Success', 'Exercise created successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to create exercise');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText type="title" style={styles.title}>
          Create Exercise
        </ThemedText>

        {/* Name */}
        <View style={styles.field}>
          <ThemedText type="defaultSemiBold" style={styles.label}>
            Exercise Name *
          </ThemedText>
          <TextInput
            style={[
              styles.input,
              { borderColor, backgroundColor, color: textColor },
              errors.name && styles.inputError,
            ]}
            value={name}
            onChangeText={setName}
            placeholder="e.g., Barbell Squat"
            placeholderTextColor={borderColor}
          />
          {errors.name && <ThemedText style={styles.errorText}>{errors.name}</ThemedText>}
        </View>

        {/* Category */}
        <View style={styles.field}>
          <ThemedText type="defaultSemiBold" style={styles.label}>
            Category *
          </ThemedText>
          <View style={[styles.pickerContainer, { borderColor, backgroundColor }]}>
            <Picker
              selectedValue={category}
              onValueChange={setCategory}
              style={[styles.picker, { color: textColor }]}
            >
              {EXERCISE_CATEGORIES.map((cat) => (
                <Picker.Item key={cat.value} label={cat.label} value={cat.value} />
              ))}
            </Picker>
          </View>
        </View>

        {/* Equipment */}
        <View style={styles.field}>
          <ThemedText type="defaultSemiBold" style={styles.label}>
            Equipment
          </ThemedText>
          <View style={[styles.pickerContainer, { borderColor, backgroundColor }]}>
            <Picker
              selectedValue={equipment}
              onValueChange={setEquipment}
              style={[styles.picker, { color: textColor }]}
            >
              {EQUIPMENT_TYPES.map((eq) => (
                <Picker.Item key={eq.value} label={eq.label} value={eq.value} />
              ))}
            </Picker>
          </View>
        </View>

        {/* Muscle Group */}
        <View style={styles.field}>
          <ThemedText type="defaultSemiBold" style={styles.label}>
            Muscle Group
          </ThemedText>
          <View style={[styles.pickerContainer, { borderColor, backgroundColor }]}>
            <Picker
              selectedValue={muscleGroup}
              onValueChange={setMuscleGroup}
              style={[styles.picker, { color: textColor }]}
            >
              {MUSCLE_GROUPS.map((mg) => (
                <Picker.Item key={mg} label={mg} value={mg} />
              ))}
            </Picker>
          </View>
        </View>

        {/* Notes */}
        <View style={styles.field}>
          <ThemedText type="defaultSemiBold" style={styles.label}>
            Notes (Optional)
          </ThemedText>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              { borderColor, backgroundColor, color: textColor },
            ]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Additional information about this exercise..."
            placeholderTextColor={borderColor}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Submit Button */}
        <Pressable
          onPress={handleSubmit}
          disabled={isSubmitting}
          style={({ pressed }) => [
            styles.submitButton,
            { backgroundColor: tintColor },
            (pressed || isSubmitting) && styles.submitButtonPressed,
          ]}
        >
          <ThemedText style={styles.submitButtonText}>
            {isSubmitting ? 'Creating...' : 'Create Exercise'}
          </ThemedText>
        </Pressable>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  title: {
    marginBottom: 24,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    paddingTop: 12,
  },
  inputError: {
    borderColor: '#ff3b30',
  },
  errorText: {
    color: '#ff3b30',
    fontSize: 12,
    marginTop: 4,
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 12,
  },
  picker: {
    height: 56,
  },
  submitButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  submitButtonPressed: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
