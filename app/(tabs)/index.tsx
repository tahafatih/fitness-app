import { IconSymbol } from "@/components/ui/icon-symbol";
import { DayCard } from "@/components/workout/DayCard";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";
import { useWorkout } from "@/context/WorkoutContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProgramScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];
  const {
    program,
    isLoading,
    updateExercise,
    updateCardioCompleted,
    getDayProgress,
    finishDay,
  } = useWorkout();

  if (isLoading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      </SafeAreaView>
    );
  }

  if (!program) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <View style={styles.emptyContainer}>
          <View
            style={[
              styles.emptyIcon,
              { backgroundColor: colors.backgroundCard },
            ]}
          >
            <IconSymbol name="dumbbell.fill" size={48} color={colors.pending} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Program Yüklenmedi
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Ayarlar sekmesine gidip JSON formatında{"\n"}antrenman programını
            içe aktarın.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Calculate overall progress
  const totalProgress = program.days.reduce(
    (acc, _, index) => acc + getDayProgress(index),
    0
  );
  const averageProgress = Math.round(totalProgress / program.days.length);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.background, colors.background]}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Info */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
            <View>
              <Text style={[styles.greeting, { color: colors.textSecondary }]}>
                Hoş geldin, {program.user} 👋
              </Text>
              <Text style={[styles.title, { color: colors.text }]}>
                Fitness Tracker
              </Text>
            </View>
            <View
              style={[
                styles.avatarPlaceholder,
                { backgroundColor: colors.tint },
              ]}
            >
              <Text style={styles.avatarText}>
                {program.user.substring(0, 1).toUpperCase()}
              </Text>
            </View>
          </Animated.View>

          {/* Featured Card: Weekly Summary */}
          <Animated.View
            entering={FadeInDown.delay(200)}
            style={styles.featuredContainer}
          >
            <LinearGradient
              colors={[colors.tint, "#2E5C55"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.featuredCard}
            >
              <View style={styles.featuredHeader}>
                <View>
                  <Text style={styles.featuredLabel}>
                    HAFTA {program.week_number}
                  </Text>
                  <Text style={styles.featuredTitle}>
                    {program.program_type}
                  </Text>
                </View>
                <View style={styles.progressCircleContainer}>
                  <Text style={styles.progressCircleText}>
                    {averageProgress}%
                  </Text>
                </View>
              </View>

              <View style={styles.progressBarLarge}>
                <View
                  style={[
                    styles.progressFillLarge,
                    {
                      width: `${averageProgress}%`,
                    },
                  ]}
                />
              </View>

              <View style={styles.featuredFooter}>
                <IconSymbol
                  name="target"
                  size={16}
                  color="rgba(255,255,255,0.8)"
                />
                <Text style={styles.focusText}>{program.goals.focus}</Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Daily Workouts Header */}
          <Animated.View
            entering={FadeInDown.delay(300)}
            style={styles.sectionHeader}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Antrenman Günlüğü
            </Text>
            <Text
              style={[styles.sectionSubtitle, { color: colors.textSecondary }]}
            >
              {
                program.days.filter(
                  (d) => getDayProgress(program.days.indexOf(d)) === 100
                ).length
              }
              /{program.days.length} Gün Tamamlandı
            </Text>
          </Animated.View>

          {/* Days */}
          <View style={styles.daysContainer}>
            {program.days.map((day, index) => (
              <DayCard
                key={`${day.day}-${index}`}
                day={day}
                dayIndex={index}
                progress={getDayProgress(index)}
                onUpdateExercise={(exerciseIndex, updates) =>
                  updateExercise(index, exerciseIndex, updates)
                }
                onUpdateCardio={(completed) =>
                  updateCardioCompleted(index, completed)
                }
                onFinish={() => {
                  Alert.alert(
                    "Antrenmanı Tamamla",
                    "Bu antrenmanı geçmişe kaydetmek istiyor musun?",
                    [
                      { text: "İptal", style: "cancel" },
                      {
                        text: "Tamamla",
                        onPress: async () => {
                          await finishDay(index);
                          Alert.alert(
                            "Başarılı",
                            "Antrenman günlüğüne kaydedildi! 🎉"
                          );
                        },
                      },
                    ]
                  );
                }}
              />
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.xs,
  },
  greeting: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
    opacity: 0.8,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  featuredContainer: {
    marginBottom: Spacing.xl,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  featuredCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    overflow: "hidden",
  },
  featuredHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.lg,
  },
  featuredLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 4,
  },
  featuredTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
  },
  progressCircleContainer: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  progressCircleText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  progressBarLarge: {
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(0,0,0,0.2)",
    marginBottom: Spacing.md,
    overflow: "hidden",
  },
  progressFillLarge: {
    height: "100%",
    backgroundColor: "#fff",
    borderRadius: 3,
  },
  featuredFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  focusText: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
    fontWeight: "500",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.xs,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  sectionSubtitle: {
    fontSize: 12,
    fontWeight: "600",
  },
  daysContainer: {
    gap: 4,
  },
});
