import { useThemeColor } from '@/hooks/use-theme-color';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { ThemedText } from '../themed-text';

interface NumberInputProps {
  value: number;
  onChangeValue: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  unit?: string;
  disabled?: boolean;
}

export function NumberInput({
  value,
  onChangeValue,
  min = 0,
  max = 9999,
  step = 1,
  label,
  unit,
  disabled = false,
}: NumberInputProps) {
  const borderColor = useThemeColor({}, 'icon');
  const backgroundColor = useThemeColor({ light: '#fff', dark: '#000' }, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');

  const handleIncrement = () => {
    const newValue = Math.min(value + step, max);
    onChangeValue(newValue);
  };

  const handleDecrement = () => {
    const newValue = Math.max(value - step, min);
    onChangeValue(newValue);
  };

  const handleTextChange = (text: string) => {
    const parsed = parseFloat(text);
    if (!isNaN(parsed)) {
      const clamped = Math.max(min, Math.min(max, parsed));
      onChangeValue(clamped);
    } else if (text === '' || text === '-') {
      onChangeValue(min);
    }
  };

  return (
    <View style={styles.container}>
      {label && (
        <ThemedText type="defaultSemiBold" style={styles.label}>
          {label}
        </ThemedText>
      )}
      <View style={styles.inputContainer}>
        <Pressable
          onPress={handleDecrement}
          disabled={disabled || value <= min}
          style={({ pressed }) => [
            styles.button,
            { borderWidth: 1, borderColor, backgroundColor: backgroundColor },
            (disabled || value <= min) && styles.buttonDisabled,
            pressed && styles.buttonPressed,
          ]}
        >
          <ThemedText style={styles.buttonText}>-</ThemedText>
        </Pressable>

        <View style={styles.valueContainer}>
          <TextInput
            style={[
              styles.input,
              { borderWidth: 1, borderColor, backgroundColor, color: textColor },
            ]}
            value={value.toString()}
            onChangeText={handleTextChange}
            keyboardType="numeric"
            editable={!disabled}
            selectTextOnFocus
          />
          {unit && <ThemedText style={styles.unit}>{unit}</ThemedText>}
        </View>

        <Pressable
          onPress={handleIncrement}
          disabled={disabled || value >= max}
          style={({ pressed }) => [
            styles.button,
            { borderWidth: 1, borderColor, backgroundColor: backgroundColor },
            (disabled || value >= max) && styles.buttonDisabled,
            pressed && styles.buttonPressed,
          ]}
        >
          <ThemedText style={styles.buttonText}>+</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  button: {
    width: 44,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.3,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  valueContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    textAlign: 'center',
  },
  unit: {
    fontSize: 14,
    opacity: 0.7,
  },
});
