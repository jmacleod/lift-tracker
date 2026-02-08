import { EXERCISE_CATEGORIES } from '@/constants/categories';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { ThemedText } from './themed-text';

interface CategoryFilterProps {
  selectedCategories: string[];
  onCategoryToggle: (category: string) => void;
}

export function CategoryFilter({ selectedCategories, onCategoryToggle }: CategoryFilterProps) {
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'icon');

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {EXERCISE_CATEGORIES.map((category) => {
        const isSelected = selectedCategories.includes(category.value);
        return (
          <Pressable
            key={category.value}
            onPress={() => onCategoryToggle(category.value)}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: isSelected ? tintColor : 'transparent',
                borderColor: isSelected ? tintColor : borderColor,
              },
              pressed && styles.pressed,
            ]}
          >
            <ThemedText
              style={[
                styles.chipText,
                { color: isSelected ? "black" : tintColor },
              ]}
            >
              {category.icon} {category.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.7,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
