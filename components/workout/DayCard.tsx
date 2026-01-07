import { IconSymbol } from "@/components/ui/icon-symbol";
import {
  BorderRadius,
  Colors,
  Spacing,
  WorkoutTypeColors,
} from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Exercise, WorkoutDay } from "@/types/workout";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeInDown,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { CardioInfo } from "./CardioInfo";
import { ExerciseRow } from "./ExerciseRow";

interface DayCardProps {
  day: WorkoutDay;
  dayIndex: number;
  progress: number;
  onUpdateExercise: (exerciseIndex: number, updates: Partial<Exercise>) => void;
  onUpdateCardio: (completed: boolean) => void;
  onFinish?: () => void;
}

export function DayCard({
  day,
  dayIndex,
  progress,
  onUpdateExercise,
  onUpdateCardio,
  onFinish,
}: DayCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];
  const [expanded, setExpanded] = useState(false);
  const isExpanded = useSharedValue(0);

  const typeColor = WorkoutTypeColors[day.type] ?? {
    bg: colors.tint,
    text: "#ffffff",
  };

  const toggleExpand = () => {
    setExpanded(!expanded);
    isExpanded.value = withTiming(!expanded ? 1 : 0, { duration: 300 });
  };

  const chevronStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${isExpanded.value * 180}deg` }],
    };
  });

  const isFullyComplete = progress === 100;

  return (
    <Animated.View
      entering={FadeInDown.delay(dayIndex * 100).springify()}
      layout={LinearTransition.springify()}
      style={styles.wrapper}
    >
      <LinearGradient
        colors={[colors.backgroundCard, colors.backgroundCard]}
        style={[
          styles.container,
          {
            borderColor: isFullyComplete
              ? colors.success + "80"
              : colors.border,
            borderWidth: 1,
          },
        ]}
      >
        {isFullyComplete && (
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: colors.success + "05",
                borderRadius: BorderRadius.lg,
              },
            ]}
          />
        )}

        {/* Header */}
        <Pressable style={styles.header} onPress={toggleExpand}>
          <View style={styles.headerLeft}>
            {/* Day indicator */}
            <View
              style={[
                styles.dayIndicator,
                {
                  backgroundColor: isFullyComplete
                    ? colors.success
                    : colors.tint,
                },
              ]}
            />
            <View style={styles.headerInfo}>
              <Text style={[styles.dayName, { color: colors.text }]}>
                {day.day}
              </Text>
              <View
                style={[
                  styles.typeBadge,
                  { backgroundColor: typeColor.bg + "20" },
                ]}
              >
                <Text style={[styles.typeText, { color: typeColor.bg }]}>
                  {day.type}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.headerRight}>
            {/* Progress */}
            <View style={styles.progressContainer}>
              <View
                style={[styles.progressBar, { backgroundColor: colors.border }]}
              >
                <Animated.View
                  style={[
                    styles.progressFill,
                    {
                      width: `${progress}%`,
                      backgroundColor: isFullyComplete
                        ? colors.success
                        : colors.tint,
                    },
                  ]}
                />
              </View>
              <Text
                style={[styles.progressText, { color: colors.textSecondary }]}
              >
                {progress}%
              </Text>
            </View>

            {/* Expand icon */}
            <Animated.View style={chevronStyle}>
              <IconSymbol name="chevron.down" size={20} color={colors.icon} />
            </Animated.View>
          </View>
        </Pressable>

        {/* Cardio summary when collapsed */}
        {!expanded && day.cardio && (
          <Animated.View
            entering={FadeInDown.duration(200)}
            exiting={FadeInDown.duration(200)}
            style={styles.cardioSummary}
          >
            <IconSymbol
              name="figure.run"
              size={14}
              color={colors.textSecondary}
            />
            <Text
              style={[
                styles.cardioSummaryText,
                { color: colors.textSecondary },
              ]}
            >
              {day.cardio.duration_min} dk cardio
              {day.cardio.completed && " ✓"}
            </Text>
          </Animated.View>
        )}

        {/* Expanded content */}
        {expanded && (
          <Animated.View
            entering={FadeInDown}
            exiting={FadeInDown}
            style={styles.content}
          >
            {/* Exercises */}
            {day.exercises.map((exercise, index) => (
              <ExerciseRow
                key={`${day.day}-${index}-${exercise.name}`}
                exercise={exercise}
                onUpdate={(updates) => onUpdateExercise(index, updates)}
              />
            ))}

            {/* Cardio - at the end */}
            {day.cardio && (
              <CardioInfo
                cardio={day.cardio}
                onToggleComplete={onUpdateCardio}
              />
            )}

            {/* Finish Button */}
            {onFinish && (
              <Pressable
                style={[styles.finishButton, { backgroundColor: colors.tint }]}
                onPress={onFinish}
              >
                <IconSymbol
                  name="checkmark.circle.fill"
                  size={20}
                  color="#fff"
                />
                <Text style={styles.finishButtonText}>Antrenmanı Tamamla</Text>
              </Pressable>
            )}
          </Animated.View>
        )}
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  container: {
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.md,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  dayIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: Spacing.md,
  },
  headerInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  dayName: {
    fontSize: 18,
    fontWeight: "700",
  },
  typeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: "transparent",
  },
  typeText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  progressBar: {
    width: 60,
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    fontWeight: "600",
    minWidth: 32,
    textAlign: "right",
  },
  cardioSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    marginTop: -Spacing.sm,
  },
  cardioSummaryText: {
    fontSize: 12,
  },
  content: {
    padding: Spacing.md,
    paddingTop: 0,
  },
  finishButton: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.sm,
  },
  finishButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});
