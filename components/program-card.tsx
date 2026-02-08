import { useThemeColor } from '@/hooks/use-theme-color';
import type { Program, ProgramWorkout } from '@/lib/types';
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from './themed-text';

interface ProgramCardProps {
  program: Program;
  nextWorkout?: ProgramWorkout;
  workoutCount?: number;
  lastCompletedDate?: string;
  onPress?: () => void;
}

export function ProgramCard({
  program,
  nextWorkout,
  workoutCount = 0,
  lastCompletedDate,
  onPress,
}: ProgramCardProps) {
  const borderColor = useThemeColor({}, 'icon');
  const backgroundColor = useThemeColor({ light: '#f5f5f5', dark: '#1a1a1a' }, 'background');
  const tintColor = useThemeColor({}, 'icon');

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        { borderColor, backgroundColor },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <ThemedText type="defaultSemiBold" style={styles.name}>
              {program.name}
            </ThemedText>
            {program.is_active === 1 && (
              <View style={[styles.activeBadge, { backgroundColor: tintColor }]}>
                <ThemedText style={styles.activeBadgeText}>Active</ThemedText>
              </View>
            )}
          </View>
          {program.description && (
            <ThemedText style={styles.description} numberOfLines={2}>
              {program.description}
            </ThemedText>
          )}
        </View>

        <View style={styles.footer}>
          {nextWorkout && (
            <View style={styles.nextWorkout}>
              <ThemedText style={styles.nextLabel}>Next:</ThemedText>
              <ThemedText type="defaultSemiBold" style={styles.nextName}>
                {nextWorkout.name}
              </ThemedText>
            </View>
          )}
          <View style={styles.metadata}>
            <ThemedText style={styles.metadataText}>
              {workoutCount} {workoutCount === 1 ? 'workout' : 'workouts'}
            </ThemedText>
            {lastCompletedDate && (
              <ThemedText style={styles.metadataText}>
                Last: {lastCompletedDate}
              </ThemedText>
            )}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    marginHorizontal: 16,
    marginVertical: 6,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.7,
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  name: {
    flex: 1,
    fontSize: 18,
  },
  activeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 8,
  },
  activeBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
  },
  footer: {
    gap: 8,
  },
  nextWorkout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nextLabel: {
    fontSize: 12,
    opacity: 0.7,
  },
  nextName: {
    fontSize: 14,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metadataText: {
    fontSize: 12,
    opacity: 0.6,
  },
});
