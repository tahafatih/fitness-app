import { BorderRadius, Colors, Spacing } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import React from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import { LineChart } from "react-native-gifted-charts";

interface ProgressChartProps {
  data: { value: number; label: string; date?: string }[];
  data2?: { value: number; label: string }[];
  title: string;
  subtitle?: string;
  unit?: string;
}

export function ProgressChart({
  data,
  data2,
  title,
  subtitle,
  unit = "kg",
}: ProgressChartProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];
  const screenWidth = Dimensions.get("window").width;

  if (data.length === 0) {
    return (
      <View
        style={[
          styles.container,
          styles.emptyContainer,
          {
            backgroundColor: colors.backgroundCard,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          Henüz yeterli veri yok
        </Text>
      </View>
    );
  }

  // Handle single data point for better visualization
  const chartData =
    data.length === 1 ? [{ value: 0, label: "" }, ...data] : data;

  const chartData2 = data2
    ? data2.length === 1
      ? [{ value: 0, label: "" }, ...data2]
      : data2
    : undefined;

  const refinedData = chartData.map((d) => ({
    ...d,
    labelTextStyle: { color: colors.textSecondary, fontSize: 10 },
  }));

  const refinedData2 = chartData2?.map((d) => ({
    ...d,
    dataPointColor: colors.warning,
    color: colors.warning,
  }));

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.backgroundCard, borderColor: colors.border },
      ]}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {subtitle}
            </Text>
          )}
        </View>
        <View style={styles.badges}>
          {data2 && (
            <View
              style={[
                styles.badge,
                { backgroundColor: colors.warning + "20", marginRight: 8 },
              ]}
            >
              <Text style={[styles.badgeText, { color: colors.warning }]}>
                1RM: {data2[data2.length - 1].value} {unit}
              </Text>
            </View>
          )}
          <View style={[styles.badge, { backgroundColor: colors.tint + "20" }]}>
            <Text style={[styles.badgeText, { color: colors.tint }]}>
              Son: {data[data.length - 1].value} {unit}
            </Text>
          </View>
        </View>
      </View>

      <View style={{ paddingVertical: Spacing.md, overflow: "hidden" }}>
        <LineChart
          data={refinedData}
          data2={refinedData2}
          areaChart
          curved
          isAnimated
          animationDuration={1200}
          width={screenWidth - 80} // Adjust for padding
          height={180}
          // Colors Line 1
          color={colors.tint}
          thickness={3}
          startFillColor={colors.tint}
          endFillColor={colors.tint}
          startOpacity={0.4}
          endOpacity={0.0}
          // Colors Line 2 (1RM)
          color2={colors.warning}
          thickness2={2}
          strokeDashArray2={[5, 5]} // Dashed line for 1RM
          // Axes
          noOfSections={4}
          yAxisColor="transparent"
          xAxisColor={colors.border}
          yAxisTextStyle={{ color: colors.textSecondary, fontSize: 11 }}
          xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
          // Points
          hideDataPoints={false}
          dataPointsColor={colors.tint}
          dataPointsRadius={4}
          // Pointer
          pointerConfig={{
            pointerStripHeight: 160,
            pointerStripColor: colors.textSecondary,
            pointerColor: colors.textSecondary,
            radius: 4,
            pointerLabelWidth: 100,
            pointerLabelHeight: 120,
            autoAdjustPointerLabelPosition: false,
            pointerLabelComponent: (items: any) => {
              const item = items[0]; // Line 1
              const item2 = items[1]; // Line 2 if available
              return (
                <View
                  style={{
                    height: 90,
                    width: 120,
                    justifyContent: "center",
                    marginTop: -30,
                    marginLeft: -50,
                  }}
                >
                  <View
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 12,
                      backgroundColor: colors.backgroundCardHover,
                      borderWidth: 1,
                      borderColor: colors.border,
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontWeight: "bold",
                        color: colors.text,
                        fontSize: 12,
                      }}
                    >
                      {item.value} {unit}
                    </Text>
                    {item2 && (
                      <Text
                        style={{
                          fontWeight: "bold",
                          color: colors.warning,
                          fontSize: 12,
                        }}
                      >
                        1RM: {item2.value}
                      </Text>
                    )}
                    {item.date && (
                      <Text
                        style={{
                          fontSize: 10,
                          textAlign: "center",
                          color: colors.textSecondary,
                          marginTop: 4,
                        }}
                      >
                        {item.date}
                      </Text>
                    )}
                  </View>
                </View>
              );
            },
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  emptyContainer: {
    padding: Spacing.xl,
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  badges: {
    flexDirection: "row",
    alignItems: "center",
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  emptyText: {
    marginTop: Spacing.sm,
  },
});
