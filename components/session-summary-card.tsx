import { StyleSheet, Pressable, View } from 'react-native';
import { ThemedText } from './themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { formatDate, formatDuration } from '@/lib/utils/date-helpers';
import type { WorkoutSession, Program, ProgramWorkout } from '@/lib/types';

interface SessionSummaryCardProps {
  session: WorkoutSession;
  program: Program;
  programWorkout: ProgramWorkout;
  exerciseCount: number;
  setCount: number;
  completedSetCount: number;
  totalVolume: number;
  onPress?: () => void;
}

export function SessionSummaryCard({
  session,
  program,
  programWorkout,
  exerciseCount,
  setCount,
  completedSetCount,
  totalVolume,
  onPress,
}: SessionSummaryCardProps) {
  const borderColor = useThemeColor({}, 'icon');
  const backgroundColor = useThemeColor({ light: '#f5f5f5', dark: '#1a1a1a' }, 'background');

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
          <ThemedText type="defaultSemiBold" style={styles.workoutName}>
            {programWorkout.name}
          </ThemedText>
          <ThemedText style={styles.date}>
            {formatDate(session.started_at)}
          </ThemedText>
        </View>

        <ThemedText style={styles.programName}>{program.name}</ThemedText>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <ThemedText style={styles.statValue}>
              {session.duration_seconds
                ? formatDuration(session.duration_seconds)
                : 'N/A'}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Duration</ThemedText>
          </View>

          <View style={styles.stat}>
            <ThemedText style={styles.statValue}>{exerciseCount}</ThemedText>
            <ThemedText style={styles.statLabel}>Exercises</ThemedText>
          </View>

          <View style={styles.stat}>
            <ThemedText style={styles.statValue}>
              {completedSetCount}/{setCount}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Sets</ThemedText>
          </View>

          <View style={styles.stat}>
            <ThemedText style={styles.statValue}>
              {Math.round(totalVolume).toLocaleString()}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Volume</ThemedText>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  workoutName: {
    flex: 1,
    fontSize: 18,
  },
  date: {
    fontSize: 12,
    opacity: 0.7,
  },
  programName: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 12,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.2)',
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  statLabel: {
    fontSize: 11,
    opacity: 0.6,
    marginTop: 2,
  },
});
