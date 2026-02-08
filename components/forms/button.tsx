import { StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { ThemedText } from '../themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  style?: any;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}: ButtonProps) {
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'icon');

  const getBackgroundColor = () => {
    if (disabled) return '#9BA1A6';
    switch (variant) {
      case 'primary':
        return tintColor;
      case 'secondary':
        return 'transparent';
      case 'danger':
        return '#ff3b30';
      default:
        return tintColor;
    }
  };

  const getTextColor = () => {
    if (variant === 'secondary') {
      return disabled ? '#9BA1A6' : tintColor;
    }
    return '#fff';
  };

  const getBorderColor = () => {
    if (variant === 'secondary') {
      return disabled ? '#9BA1A6' : tintColor;
    }
    return 'transparent';
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
        },
        variant === 'secondary' && styles.secondaryButton,
        (pressed || loading) && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <ThemedText style={[styles.text, { color: getTextColor() }]}>
          {title}
        </ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  secondaryButton: {
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.7,
  },
  text: {
    fontWeight: '600',
    fontSize: 16,
  },
});
