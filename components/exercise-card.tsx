import { StyleSheet, Pressable, View } from 'react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { Exercise } from '@/lib/types';

interface ExerciseCardProps {
  exercise: Exercise;
  onPress?: () => void;
}

export function ExerciseCard({ exercise, onPress }: ExerciseCardProps) {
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
          <ThemedText type="defaultSemiBold" style={styles.name}>
            {exercise.name}
          </ThemedText>
          {exercise.is_custom === 1 && (
            <View style={styles.customBadge}>
              <ThemedText style={styles.customBadgeText}>Custom</ThemedText>
            </View>
          )}
        </View>

        <View style={styles.metadata}>
          <View style={styles.badge}>
            <ThemedText style={styles.badgeText}>{exercise.category}</ThemedText>
          </View>
          {exercise.equipment && (
            <View style={[styles.badge, styles.equipmentBadge]}>
              <ThemedText style={styles.badgeText}>{exercise.equipment}</ThemedText>
            </View>
          )}
          {exercise.muscle_group && (
            <ThemedText style={styles.muscleGroup}>{exercise.muscle_group}</ThemedText>
          )}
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
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  name: {
    flex: 1,
    fontSize: 16,
  },
  customBadge: {
    backgroundColor: '#0a7ea4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 8,
  },
  customBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    backgroundColor: '#0a7ea4',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  equipmentBadge: {
    backgroundColor: '#687076',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  muscleGroup: {
    fontSize: 12,
    opacity: 0.7,
    textTransform: 'capitalize',
  },
});
