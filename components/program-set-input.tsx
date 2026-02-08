import { StyleSheet, View } from 'react-native';
import { NumberInput } from './forms/number-input';
import { ThemedText } from './themed-text';

interface ProgramSetInputProps {
  setNumber: number;
  targetReps: number;
  targetWeight: number;
  restSeconds: number;
  onChangeReps: (value: number) => void;
  onChangeWeight: (value: number) => void;
  onChangeRest: (value: number) => void;
}

export function ProgramSetInput({
  setNumber,
  targetReps,
  targetWeight,
  restSeconds,
  onChangeReps,
  onChangeWeight,
  onChangeRest,
}: ProgramSetInputProps) {
  return (
    <View style={styles.container}>
      <ThemedText type="defaultSemiBold" style={styles.setLabel}>
        Set {setNumber}
      </ThemedText>

      <NumberInput
        value={targetReps}
        onChangeValue={onChangeReps}
        label="Reps"
        min={1}
        max={999}
      />

      <NumberInput
        value={targetWeight}
        onChangeValue={onChangeWeight}
        label="Weight"
        min={0}
        max={999}
        step={5}
        unit="lbs"
      />

      <NumberInput
        value={restSeconds}
        onChangeValue={onChangeRest}
        label="Rest Time"
        min={0}
        max={600}
        step={15}
        unit="sec"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
  },
  setLabel: {
    fontSize: 16,
    marginBottom: 12,
  },
});
