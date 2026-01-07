import { HistoryCalendar } from "@/components/history/HistoryCalendar";
import { ProgressChart } from "@/components/history/ProgressChart";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";
import { useWorkout } from "@/context/WorkoutContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { WorkoutLog } from "@/types/workout";
import React, { useMemo, useState } from "react";
import { ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HistoryScreen() {
  const { history, isLoading } = useWorkout();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];

  // Default to today or the last active date
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const selectedLog: WorkoutLog | undefined = history[selectedDate];

  // Analyze history for charts
  // Let's find top 3 exercises by volume
  // Analyze history for charts
  // Filter for key compound movements: Bench Press, Squat, Deadlift, Overhead Press, Row
  const exerciseTrends = useMemo(() => {
    const trends: Record<
      string,
      { value: number; label: string; date: string; oneRM: number }[]
    > = {};

    const whitelist = ["bench", "squat", "deadlift", "overhead", "row"];
    const sortedDates = Object.keys(history).sort();

    sortedDates.forEach((date) => {
      const log = history[date];
      log.exercises.forEach((ex) => {
        if (!ex.completed) return;

        // Check against whitelist (case insensitive partial match)
        const nameLower = ex.name.toLowerCase();
        const isCompound = whitelist.some((w) => nameLower.includes(w));
        if (!isCompound) return;

        // Calculate Max 1RM for the day
        let max1RM = 0;
        let maxWeight = 0;

        // Helper to calc 1RM: Epley Formula -> Weight * (1 + Reps/30)
        const calc1RM = (w: number, r: number) => w * (1 + r / 30);

        if (ex.logs && ex.logs.length > 0) {
          // Check all logs
          ex.logs.forEach((l) => {
            const w = l.weight;
            const r =
              typeof l.reps === "number"
                ? l.reps
                : parseInt(l.reps as string) || 0;
            const oneRM = calc1RM(w, r);
            if (oneRM > max1RM) max1RM = oneRM;
            if (w > maxWeight) maxWeight = w;
          });
        } else {
          // Use summary values
          const w = ex.actual_weight_kg || ex.target_weight_kg || 0;
          const r =
            typeof ex.actual_reps === "number"
              ? ex.actual_reps
              : parseInt(ex.actual_reps as string) ||
                (typeof ex.reps === "number"
                  ? ex.reps
                  : parseInt(ex.reps as string)) ||
                0;

          if (w > 0) {
            max1RM = calc1RM(w, r);
            maxWeight = w;
          }
        }

        if (maxWeight === 0) return;

        if (!trends[ex.name]) {
          trends[ex.name] = [];
        }

        // Add point: value = weight, label = date (MM/DD)
        const dateObj = new Date(date);
        const label = `${dateObj.getDate()}/${dateObj.getMonth() + 1}`;

        trends[ex.name].push({
          value: maxWeight,
          label,
          date,
          oneRM: Math.round(max1RM),
        });
      });
    });

    return Object.entries(trends)
      .filter(([_, data]) => data.length >= 1) // Need at least 1 point
      .sort((a, b) => b[1].length - a[1].length); // Sort by most frequent
  }, [history]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Geçmiş & İlerleme
          </Text>
          <Text
            style={[styles.headerSubtitle, { color: colors.textSecondary }]}
          >
            Antrenman günlüğün ve gelişim grafiklerin
          </Text>
        </View>

        {/* Calendar */}
        <View style={styles.section}>
          <HistoryCalendar
            logs={history}
            selectedDate={selectedDate}
            onDayPress={setSelectedDate}
          />
        </View>

        {/* Daily Summary */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Günlük Özet ({selectedDate})
          </Text>

          {selectedLog ? (
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: colors.backgroundCard },
              ]}
            >
              <View style={styles.summaryHeader}>
                <Text style={[styles.dayName, { color: colors.text }]}>
                  {selectedLog.dayName}
                </Text>
                <View
                  style={[styles.tag, { backgroundColor: colors.tint + "20" }]}
                >
                  <Text style={[styles.tagText, { color: colors.tint }]}>
                    {selectedLog.dayType}
                  </Text>
                </View>
              </View>

              <View style={styles.statsRow}>
                <View style={styles.stat}>
                  <Text style={[styles.statValue, { color: colors.text }]}>
                    {selectedLog.exercises.length}
                  </Text>
                  <Text
                    style={[styles.statLabel, { color: colors.textSecondary }]}
                  >
                    Egzersiz
                  </Text>
                </View>
                {selectedLog.cardio && (
                  <View style={styles.stat}>
                    <Text style={[styles.statValue, { color: colors.text }]}>
                      {selectedLog.cardio.duration_min}dk
                    </Text>
                    <Text
                      style={[
                        styles.statLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Kardiyo
                    </Text>
                  </View>
                )}
                <View style={styles.stat}>
                  <IconSymbol
                    name="checkmark.circle.fill"
                    size={20}
                    color={colors.success}
                  />
                  <Text
                    style={[
                      styles.statLabel,
                      { color: colors.textSecondary, marginTop: 4 },
                    ]}
                  >
                    Tamamlandı
                  </Text>
                </View>
              </View>

              {/* Completed Exercises List */}
              <View
                style={[styles.exerciseList, { borderTopColor: colors.border }]}
              >
                <Text
                  style={[styles.listTitle, { color: colors.textSecondary }]}
                >
                  Yapılanlar:
                </Text>
                {selectedLog.exercises
                  .filter((e) => e.completed)
                  .map((ex, i) => (
                    <View key={i} style={styles.listItem}>
                      <IconSymbol
                        name="dumbbell.fill"
                        size={12}
                        color={colors.tint}
                      />
                      <Text
                        style={[styles.listItemText, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {ex.name}:
                      </Text>
                      <Text
                        style={[
                          styles.listItemValue,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {ex.actual_weight_kg || ex.target_weight_kg}kg (Best)
                      </Text>
                    </View>
                  ))}
              </View>
            </View>
          ) : (
            <View
              style={[
                styles.emptyState,
                { backgroundColor: colors.backgroundCard + "50" },
              ]}
            >
              <IconSymbol
                name="calendar.badge.clock"
                size={32}
                color={colors.textSecondary}
              />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Bu tarihte kayıtlı antrenman yok.
              </Text>
            </View>
          )}
        </View>

        {/* Charts */}
        {exerciseTrends.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Gelişim Analizi
            </Text>
            {exerciseTrends.map(([name, data]) => (
              <ProgressChart
                key={name}
                title={name}
                data={data}
                data2={data.map((d) => ({ value: d.oneRM, label: d.label }))}
                unit="kg"
                subtitle="Ağırlık & 1RM"
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl + 20,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: Spacing.md,
  },
  summaryCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  summaryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  dayName: {
    fontSize: 18,
    fontWeight: "600",
  },
  tag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  tagText: {
    fontSize: 12,
    fontWeight: "700",
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.xl,
  },
  stat: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
  },
  emptyState: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "rgba(150,150,150,0.2)",
    gap: Spacing.md,
  },
  emptyText: {
    fontSize: 14,
  },
  exerciseList: {
    paddingTop: Spacing.md,
    marginTop: Spacing.md,
    borderTopWidth: 1,
  },
  listTitle: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: Spacing.xs,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
    gap: Spacing.xs,
  },
  listItemText: {
    fontSize: 14,
    fontWeight: "500",
    flex: 1,
  },
  listItemValue: {
    fontSize: 14,
    fontWeight: "400",
  },
});
