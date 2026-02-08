import { useThemeColor } from '@/hooks/use-theme-color';
import type { SessionSet } from '@/lib/types';
import { Pressable, StyleSheet, View } from 'react-native';
import { NumberInput } from './forms/number-input';
import { ThemedText } from './themed-text';

interface SessionSetInputProps {
  set: SessionSet;
  onUpdate?: (updates: {
    actual_reps: number;
    actual_weight: number;
    completed?: boolean;
  }) => void;
  previousSet?: { actual_reps: number; actual_weight: number };
}

export function SessionSetInput({
  set,
  onUpdate,
  previousSet,
}: SessionSetInputProps) {
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'icon');
  const isReadOnly = !onUpdate;

  const handleComplete = () => {
    if (!onUpdate) return;
    onUpdate({
      actual_reps: set.actual_reps,
      actual_weight: set.actual_weight,
      completed: !set.completed,
    });
  };

  return (
    <View style={styles.container}>
      {/* Set Header */}
      <View style={styles.header}>
        <View style={styles.setInfo}>
          <ThemedText type="defaultSemiBold" style={styles.setLabel}>
            Set {set.set_number}
          </ThemedText>
          <ThemedText style={styles.target}>
            Target: {set.target_reps} reps @ {set.target_weight} lbs
          </ThemedText>
          {previousSet ? (
            <ThemedText style={styles.previous}>
              Last: {previousSet.actual_reps} reps @ {previousSet.actual_weight} lbs
            </ThemedText>
          ) : null}
        </View>

        <Pressable
          onPress={isReadOnly ? undefined : handleComplete}
          disabled={isReadOnly}
          style={[
            styles.checkbox,
            { borderColor },
            isReadOnly ? styles.checkboxDisabled : null,
          ]}
        >
          {set.completed ? <ThemedText style={styles.checkmark}>✓</ThemedText> : null}
        </Pressable>
      </View>

      {/* Inputs */}
      <View style={styles.inputs}>
        <NumberInput
          value={set.actual_reps}
          onChangeValue={
            isReadOnly
              ? () => {}
              : (value) =>
                  onUpdate!({
                    actual_reps: value,
                    actual_weight: set.actual_weight,
                  })
          }
          label="Reps"
          min={0}
          max={999}
          disabled={isReadOnly}
        />

        <NumberInput
          value={set.actual_weight}
          onChangeValue={
            isReadOnly
              ? () => {}
              : (value) =>
                  onUpdate!({
                    actual_reps: set.actual_reps,
                    actual_weight: value,
                  })
          }
          label="Weight"
          min={0}
          max={9999}
          step={5}
          unit="lbs"
          disabled={isReadOnly}
        />
      </View>

      {/* Rest Timer Info */}
      {set.rest_seconds ? (
        <ThemedText style={styles.restInfo}>
          Rest: {Math.floor(set.rest_seconds / 60)}:{(set.rest_seconds % 60).toString().padStart(2, '0')}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  setInfo: {
    flex: 1,
    gap: 4,
  },
  setLabel: {
    fontSize: 16,
  },
  target: {
    fontSize: 12,
    opacity: 0.7,
  },
  previous: {
    fontSize: 12,
    opacity: 0.5,
    fontStyle: 'italic',
  },
  checkbox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDisabled: {
    opacity: 0.5,
  },
  checkmark: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  inputs: {
    gap: 8,
  },
  restInfo: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 8,
    textAlign: 'center',
  },
});
