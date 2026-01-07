import { IconSymbol } from "@/components/ui/icon-symbol";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { CardioInfo as CardioInfoType } from "@/types/workout";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface CardioInfoProps {
  cardio: CardioInfoType;
  onToggleComplete: (completed: boolean) => void;
}

export function CardioInfo({ cardio, onToggleComplete }: CardioInfoProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];
  const isCompleted = cardio.completed ?? false;

  return (
    <Pressable
      style={[
        styles.container,
        {
          backgroundColor: isCompleted
            ? colors.success + "20"
            : colors.backgroundCard,
          borderColor: isCompleted ? colors.success : colors.border,
        },
      ]}
      onPress={() => onToggleComplete(!isCompleted)}
    >
      <View style={styles.iconContainer}>
        <IconSymbol
          name={isCompleted ? "checkmark.circle.fill" : "figure.run"}
          size={20}
          color={isCompleted ? colors.success : colors.tint}
        />
      </View>
      <View style={styles.content}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Cardio
        </Text>
        <Text style={[styles.duration, { color: colors.text }]}>
          {cardio.duration_min} dakika
          {cardio.incline > 0 && ` @ %${cardio.incline} eğim`}
        </Text>
      </View>
      <View style={styles.checkContainer}>
        <IconSymbol
          name={isCompleted ? "checkmark.circle.fill" : "circle"}
          size={24}
          color={isCompleted ? colors.success : colors.pending}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  content: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  duration: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 2,
  },
  checkContainer: {
    marginLeft: Spacing.sm,
  },
});
