import { useThemeColor } from '@/hooks/use-theme-color';
import { formatRestTime } from '@/lib/utils/date-helpers';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from './themed-text';

interface RestTimerProps {
  initialSeconds?: number;
  onComplete?: () => void;
}

export function RestTimer({ initialSeconds = 90, onComplete }: RestTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'icon');
  const backgroundColor = useThemeColor({ light: '#fff', dark: '#000' }, 'background');

  useEffect(() => {
    if (isRunning && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            handleComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeRemaining]);

  const handleComplete = async () => {
    setIsRunning(false);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onComplete?.();
  };

  const handleStartPause = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeRemaining(initialSeconds);
  };

  const handleAddTime = (seconds: number) => {
    setTimeRemaining((prev) => Math.max(0, prev + seconds));
  };

  const progress = timeRemaining / initialSeconds;
  const isAlmostDone = timeRemaining <= 10 && timeRemaining > 0;

  return (
    <View style={styles.container}>
      {/* Timer Display */}
      <View
        style={[
          styles.timerCircle,
          { borderColor: isAlmostDone ? '#ff3b30' : tintColor },
        ]}
      >
        <ThemedText
          style={[
            styles.timeText,
            { color: isAlmostDone ? '#ff3b30' : tintColor },
          ]}
        >
          {formatRestTime(timeRemaining)}
        </ThemedText>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <Pressable
          onPress={handleReset}
          style={({ pressed }) => [
            styles.button,
            styles.smallButton,
            { borderColor },
            pressed && styles.buttonPressed,
          ]}
        >
          <ThemedText style={styles.buttonText}>Reset</ThemedText>
        </Pressable>

        <Pressable
          onPress={handleStartPause}
          style={({ pressed }) => [
            styles.button,
            styles.largeButton,
            { borderWidth: 1, borderColor: tintColor, backgroundColor: backgroundColor },
            pressed && styles.buttonPressed,
          ]}
        >
          <ThemedText style={styles.buttonTextWhite}>
            {isRunning ? 'Pause' : 'Start'}
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={() => handleAddTime(15)}
          style={({ pressed }) => [
            styles.button,
            styles.smallButton,
            { borderColor },
            pressed && styles.buttonPressed,
          ]}
        >
          <ThemedText style={styles.buttonText}>+15s</ThemedText>
        </Pressable>
      </View>

      {/* Quick Add Buttons */}
      <View style={styles.quickAdd}>
        <Pressable onPress={() => handleAddTime(30)} style={[styles.quickButton, { borderColor: tintColor}]}>
          <ThemedText style={styles.quickButtonText}>+30s</ThemedText>
        </Pressable>
        <Pressable onPress={() => handleAddTime(60)} style={[styles.quickButton, { borderColor: tintColor}]}>
          <ThemedText style={styles.quickButtonText}>+1m</ThemedText>
        </Pressable>
        <Pressable onPress={() => handleAddTime(-15)} style={[styles.quickButton, { borderColor: tintColor}]}>
          <ThemedText style={styles.quickButtonText}>-15s</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    alignItems: 'center',
  },
  timerCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  timeText: {
    fontSize: 48,
    fontWeight: 'bold',
    lineHeight: 60,
  },
  controls: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  button: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallButton: {
    borderWidth: 2,
    paddingHorizontal: 20,
  },
  largeButton: {
    paddingHorizontal: 40,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    fontWeight: '600',
    fontSize: 14,
  },
  buttonTextWhite: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  quickAdd: {
    flexDirection: 'row',
    gap: 8,
  },
  quickButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 12,
  },
  quickButtonText: {
    fontSize: 12,
    opacity: 0.6,
  },
});
