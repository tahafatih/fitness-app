import { BorderRadius, Colors, Spacing } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { WorkoutLog } from "@/types/workout";
import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { Calendar, DateData, LocaleConfig } from "react-native-calendars";

// Set up Turkish locale
LocaleConfig.locales["tr"] = {
  monthNames: [
    "Ocak",
    "Şubat",
    "Mart",
    "Nisan",
    "Mayıs",
    "Haziran",
    "Temmuz",
    "Ağustos",
    "Eylül",
    "Ekim",
    "Kasım",
    "Aralık",
  ],
  monthNamesShort: [
    "Oca",
    "Şub",
    "Mar",
    "Nis",
    "May",
    "Haz",
    "Tem",
    "Ağu",
    "Eyl",
    "Eki",
    "Kas",
    "Ara",
  ],
  dayNames: [
    "Pazar",
    "Pazartesi",
    "Salı",
    "Çarşamba",
    "Perşembe",
    "Cuma",
    "Cumartesi",
  ],
  dayNamesShort: ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"],
  today: "Bugün",
};
LocaleConfig.defaultLocale = "tr";

interface HistoryCalendarProps {
  logs: Record<string, WorkoutLog>;
  onDayPress: (date: string) => void;
  selectedDate: string;
}

export function HistoryCalendar({
  logs,
  onDayPress,
  selectedDate,
}: HistoryCalendarProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];

  const markedDates = useMemo(() => {
    const marks: any = {};

    // Mark workout days
    Object.values(logs).forEach((log) => {
      marks[log.date] = {
        marked: true,
        dotColor: colors.success,
        activeOpacity: 0.8,
      };
    });

    // Override selected date
    marks[selectedDate] = {
      ...marks[selectedDate],
      selected: true,
      selectedColor: colors.tint,
      selectedTextColor: "#fff",
      disableTouchEvent: true,
    };

    return marks;
  }, [logs, selectedDate, colors]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.backgroundCard, borderColor: colors.border },
      ]}
    >
      <Calendar
        onDayPress={(day: DateData) => onDayPress(day.dateString)}
        markedDates={markedDates}
        theme={{
          calendarBackground: colors.backgroundCard,
          textSectionTitleColor: colors.textSecondary,
          selectedDayBackgroundColor: colors.tint,
          selectedDayTextColor: "#ffffff",
          todayTextColor: colors.tint,
          dayTextColor: colors.text,
          textDisabledColor: colors.textSecondary + "50",
          dotColor: colors.success,
          selectedDotColor: "#ffffff",
          arrowColor: colors.tint,
          monthTextColor: colors.text,
          indicatorColor: colors.tint,
          textDayFontWeight: "500",
          textMonthFontWeight: "bold",
          textDayHeaderFontWeight: "500",
          textDayFontSize: 14,
          textMonthFontSize: 16,
          textDayHeaderFontSize: 12,
        }}
        firstDay={1} // Monday start
        enableSwipeMonths={true}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: "hidden",
    paddingBottom: Spacing.sm,
  },
});
