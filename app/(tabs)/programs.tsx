import { ProgramCard } from '@/components/program-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useProgramsStore } from '@/lib/stores/programs-store';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

export default function ProgramsScreen() {
  const { programs, loadPrograms, isLoading } = useProgramsStore();
  const tintColor = useThemeColor({}, 'background');
  const borderColor = useThemeColor({}, 'icon');

  useEffect(() => {
    loadPrograms();
  }, []);

  const handleCreateProgram = () => {
    router.push('/program/create' as any);
  };

  const handleProgramPress = (programId: number) => {
    router.push(`/program/${programId}`);
  };

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <ThemedText type="title">Programs</ThemedText>
        <Pressable
          onPress={handleCreateProgram}
          style={({ pressed }) => [
            styles.addButton,
            { backgroundColor: tintColor },
            { borderColor: borderColor },
            pressed && styles.addButtonPressed,
          ]}
        >
          <ThemedText style={styles.addButtonText}>+ New</ThemedText>
        </Pressable>
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ThemedText>Loading programs...</ThemedText>
        </View>
      ) : programs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <ThemedText style={styles.emptyText}>No programs yet</ThemedText>
          <ThemedText style={styles.emptySubtext}>
            Create your first workout program to get started
          </ThemedText>
          <Pressable
            onPress={handleCreateProgram}
            style={({ pressed }) => [
              styles.createButton,
              { backgroundColor: tintColor },
              pressed && styles.addButtonPressed,
            ]}
          >
            <ThemedText style={styles.createButtonText}>
              Create Program
            </ThemedText>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {programs.map((program) => (
            <ProgramCard
              key={program.id}
              program={program}
              workoutCount={program.workout_count}
              onPress={() => handleProgramPress(program.id)}
            />
          ))}
        </ScrollView>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonPressed: {
    opacity: 0.7,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.6,
    textAlign: 'center',
    marginBottom: 24,
  },
  createButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  createButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  listContent: {
    paddingVertical: 8,
  },
});
