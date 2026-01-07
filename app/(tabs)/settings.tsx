import { IconSymbol } from "@/components/ui/icon-symbol";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";
import { useWorkout } from "@/context/WorkoutContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import * as Clipboard from "expo-clipboard";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];
  const { program, importProgram, exportProgram, clearProgram } = useWorkout();
  const [jsonInput, setJsonInput] = useState("");
  const [isImporting, setIsImporting] = useState(false);

  const handleImport = async () => {
    if (!jsonInput.trim()) {
      Alert.alert("Hata", "Lütfen JSON verisini yapıştırın.");
      return;
    }

    setIsImporting(true);
    const success = await importProgram(jsonInput);
    setIsImporting(false);

    if (success) {
      setJsonInput("");
      Alert.alert("Başarılı", "Antrenman programı başarıyla içe aktarıldı! 🎉");
    } else {
      Alert.alert("Hata", "JSON formatı geçersiz. Lütfen kontrol edin.");
    }
  };

  const handleExport = async () => {
    const json = exportProgram();
    if (!json) {
      Alert.alert("Hata", "Dışa aktarılacak program yok.");
      return;
    }

    await Clipboard.setStringAsync(json);
    Alert.alert("Kopyalandı", "Antrenman programı panoya kopyalandı! 📋");
  };

  const handleClear = () => {
    Alert.alert(
      "Programı Sil",
      "Tüm antrenman verilerini silmek istediğinize emin misiniz? Bu işlem geri alınamaz.",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            await clearProgram();
            Alert.alert("Silindi", "Antrenman programı silindi.");
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <Text style={[styles.title, { color: colors.text }]}>Ayarlar</Text>

          {/* Current Program Info */}
          {program && (
            <View
              style={[styles.card, { backgroundColor: colors.backgroundCard }]}
            >
              <View style={styles.cardHeader}>
                <IconSymbol
                  name="info.circle.fill"
                  size={20}
                  color={colors.tint}
                />
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  Mevcut Program
                </Text>
              </View>
              <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                  <Text
                    style={[styles.infoLabel, { color: colors.textSecondary }]}
                  >
                    Kullanıcı
                  </Text>
                  <Text style={[styles.infoValue, { color: colors.text }]}>
                    {program.user}
                  </Text>
                </View>
                <View style={styles.infoItem}>
                  <Text
                    style={[styles.infoLabel, { color: colors.textSecondary }]}
                  >
                    Hafta
                  </Text>
                  <Text style={[styles.infoValue, { color: colors.text }]}>
                    {program.week_number}
                  </Text>
                </View>
                <View style={styles.infoItem}>
                  <Text
                    style={[styles.infoLabel, { color: colors.textSecondary }]}
                  >
                    Başlangıç
                  </Text>
                  <Text style={[styles.infoValue, { color: colors.text }]}>
                    {program.start_date}
                  </Text>
                </View>
                <View style={styles.infoItem}>
                  <Text
                    style={[styles.infoLabel, { color: colors.textSecondary }]}
                  >
                    Program
                  </Text>
                  <Text style={[styles.infoValue, { color: colors.text }]}>
                    {program.program_type}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Import Section */}
          <View
            style={[styles.card, { backgroundColor: colors.backgroundCard }]}
          >
            <View style={styles.cardHeader}>
              <IconSymbol
                name="square.and.arrow.down.fill"
                size={20}
                color={colors.success}
              />
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                JSON İçe Aktar
              </Text>
            </View>
            <Text
              style={[styles.cardDescription, { color: colors.textSecondary }]}
            >
              AI&apos;dan aldığınız antrenman programını JSON formatında
              yapıştırın.
            </Text>
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: colors.background,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              value={jsonInput}
              onChangeText={setJsonInput}
              placeholder='{"user": "Fatih", "week_number": 1, ...}'
              placeholderTextColor={colors.pending}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
            <Pressable
              style={[
                styles.button,
                styles.primaryButton,
                { backgroundColor: colors.success },
                isImporting && styles.buttonDisabled,
              ]}
              onPress={handleImport}
              disabled={isImporting}
            >
              <IconSymbol
                name="arrow.down.circle.fill"
                size={20}
                color="#fff"
              />
              <Text style={styles.buttonText}>
                {isImporting ? "İçe Aktarılıyor..." : "İçe Aktar"}
              </Text>
            </Pressable>
          </View>

          {/* Export Section */}
          <View
            style={[styles.card, { backgroundColor: colors.backgroundCard }]}
          >
            <View style={styles.cardHeader}>
              <IconSymbol
                name="square.and.arrow.up.fill"
                size={20}
                color={colors.tint}
              />
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                JSON Dışa Aktar
              </Text>
            </View>
            <Text
              style={[styles.cardDescription, { color: colors.textSecondary }]}
            >
              Tamamlanan antrenmanları actual değerlerle birlikte dışa aktarın.
            </Text>
            <Pressable
              style={[
                styles.button,
                { backgroundColor: colors.tint },
                !program && styles.buttonDisabled,
              ]}
              onPress={handleExport}
              disabled={!program}
            >
              <IconSymbol name="doc.on.clipboard.fill" size={20} color="#fff" />
              <Text style={styles.buttonText}>Panoya Kopyala</Text>
            </Pressable>
          </View>

          {/* Clear Section */}
          {program && (
            <View
              style={[styles.card, { backgroundColor: colors.backgroundCard }]}
            >
              <View style={styles.cardHeader}>
                <IconSymbol name="trash.fill" size={20} color={colors.error} />
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  Tehlikeli Bölge
                </Text>
              </View>
              <Text
                style={[
                  styles.cardDescription,
                  { color: colors.textSecondary },
                ]}
              >
                Mevcut antrenman programını ve tüm verileri sil.
              </Text>
              <Pressable
                style={[styles.button, styles.dangerButton]}
                onPress={handleClear}
              >
                <IconSymbol name="trash.fill" size={20} color={colors.error} />
                <Text style={[styles.buttonText, { color: colors.error }]}>
                  Programı Sil
                </Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: Spacing.lg,
    marginTop: Spacing.md,
  },
  card: {
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  cardDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },
  infoItem: {
    flex: 1,
    minWidth: "40%",
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "600",
  },
  textInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: 14,
    minHeight: 120,
    marginBottom: Spacing.md,
    fontFamily: Platform.select({
      ios: "Menlo",
      android: "monospace",
      default: "monospace",
    }),
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  primaryButton: {},
  dangerButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#ef4444",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
