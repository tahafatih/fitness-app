import { IconSymbol } from "@/components/ui/icon-symbol";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Exercise, SetLog } from "@/types/workout";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, {
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

interface ExerciseRowProps {
  exercise: Exercise;
  onUpdate: (updates: Partial<Exercise>) => void;
}

export function ExerciseRow({ exercise, onUpdate }: ExerciseRowProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];
  const isCompleted = exercise.completed ?? false;
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [actualSets, setActualSets] = useState(
    exercise.actual_sets?.toString() ?? exercise.sets.toString()
  );
  const [actualWeight, setActualWeight] = useState(
    exercise.actual_weight_kg?.toString() ??
      exercise.target_weight_kg.toString()
  );
  const [actualReps, setActualReps] = useState(
    exercise.actual_reps?.toString() ?? exercise.reps.toString()
  );

  // Note State
  const [noteText, setNoteText] = useState(exercise.note ?? "");

  // Advanced Mode State
  const [isAdvancedMode, setIsAdvancedMode] = useState(
    !!(exercise.logs && exercise.logs.length > 0)
  );
  const [logs, setLogs] = useState<SetLog[]>(
    exercise.logs && exercise.logs.length > 0
      ? exercise.logs
      : Array(exercise.sets)
          .fill(0)
          .map(() => ({
            reps: exercise.reps,
            weight: exercise.target_weight_kg,
            completed: false,
          }))
  );

  const scale = useSharedValue(1);

  const handleToggleComplete = () => {
    scale.value = withSequence(
      withTiming(0.95, { duration: 100 }),
      withTiming(1, { duration: 100 })
    );

    if (!isCompleted) {
      // When completing quickly, determine what to save
      // If advanced data exists, maybe we assume they just want to mark overall done.
      // But usually this toggle matches the "Simple" view unless configured otherwise.
      // For now, let's keep it simple: Just mark completed, but if logs exist, they stay.
      onUpdate({
        completed: true,
        // If logs exist, we should probably mark them as completed too?
        logs: exercise.logs?.map((l) => ({ ...l, completed: true })),

        actual_sets: actualSets ? parseInt(actualSets) : exercise.sets,
        actual_weight_kg: actualWeight
          ? parseFloat(actualWeight.replace(",", "."))
          : exercise.target_weight_kg,
        actual_reps: actualReps || exercise.reps.toString(),
      });
    } else {
      onUpdate({
        completed: false,
        logs: exercise.logs?.map((l) => ({ ...l, completed: false })),
      });
    }
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handleOpenModal = () => {
    // Reset to current values when opening
    setActualSets(exercise.actual_sets?.toString() ?? exercise.sets.toString());
    setActualWeight(
      exercise.actual_weight_kg?.toString() ??
        exercise.target_weight_kg.toString()
    );
    setActualReps(exercise.actual_reps?.toString() ?? exercise.reps.toString());
    setNoteText(exercise.note ?? "");

    // Initialize Logs if not present or resync
    const currentLogs =
      exercise.logs && exercise.logs.length > 0
        ? exercise.logs
        : Array(
            parseInt(
              exercise.actual_sets?.toString() ?? exercise.sets.toString()
            ) || 1
          )
            .fill(0)
            .map(() => ({
              reps: exercise.reps,
              weight: exercise.target_weight_kg,
              completed: false,
            }));
    setLogs(currentLogs);
    setIsAdvancedMode(!!(exercise.logs && exercise.logs.length > 0));

    setIsModalVisible(true);
  };

  const handleSave = () => {
    const noteUpdate = noteText.trim() ? noteText.trim() : undefined;
    if (isAdvancedMode) {
      // Save logs
      onUpdate({
        logs: logs.map((l) => ({ ...l, completed: true })),
        note: noteUpdate,
        completed: true, // Auto-mark completed when saving details
        actual_sets: logs.length,
        actual_weight_kg: logs.length > 0 ? logs[0].weight : undefined,
        actual_reps: logs.length > 0 ? logs[0].reps : undefined,
      });
    } else {
      // Save simple
      onUpdate({
        actual_sets: actualSets ? parseInt(actualSets) : undefined,
        actual_weight_kg: actualWeight
          ? parseFloat(actualWeight.replace(",", "."))
          : undefined,
        actual_reps: actualReps || undefined,
        note: noteUpdate,
        logs: undefined,
      });
    }
    setIsModalVisible(false);
  };

  // Advanced Mode Helpers
  const addSet = () => {
    const lastLog = logs[logs.length - 1];
    setLogs([
      ...logs,
      {
        reps: lastLog ? lastLog.reps : exercise.reps,
        weight: lastLog ? lastLog.weight : exercise.target_weight_kg,
        completed: false,
      },
    ]);
  };

  const removeSet = (index: number) => {
    const newLogs = [...logs];
    newLogs.splice(index, 1);
    setLogs(newLogs);
  };

  const updateLog = (index: number, updates: Partial<SetLog>) => {
    const newLogs = [...logs];
    newLogs[index] = { ...newLogs[index], ...updates };
    setLogs(newLogs);
  };

  const repsDisplay =
    typeof exercise.reps === "number" ? exercise.reps : exercise.reps;

  const hasActualValues =
    exercise.actual_sets !== undefined ||
    exercise.actual_weight_kg !== undefined ||
    exercise.actual_reps !== undefined ||
    (exercise.logs && exercise.logs.length > 0);

  // Generate display string for hybrid mode
  const getActualDisplay = () => {
    if (exercise.logs && exercise.logs.length > 0) {
      // Check if weights are same
      const allSameWeight = exercise.logs.every(
        (l) => l.weight === exercise.logs![0].weight
      );
      const weight = exercise.logs[0].weight;

      if (allSameWeight) {
        const repsStr = exercise.logs.map((l) => l.reps).join("-");
        return { main: `${repsStr} reps`, sub: `@ ${weight}kg` };
      } else {
        return {
          main: `${exercise.logs.length} Set (Detaylı)`,
          sub: "Değişken Ağırlık",
        };
      }
    }

    // Fallback Simple
    return {
      main: `${exercise.actual_sets ?? exercise.sets}×${
        exercise.actual_reps ?? "-"
      }`,
      sub: `${exercise.actual_weight_kg ?? "-"}kg`,
    };
  };

  const display = getActualDisplay();

  return (
    <>
      <Animated.View
        style={[animatedStyle]}
        layout={LinearTransition.springify()}
      >
        <Pressable
          style={[
            styles.container,
            {
              backgroundColor: isCompleted
                ? colors.success + "15"
                : colors.backgroundCard,
              borderColor: isCompleted ? colors.success + "40" : colors.border,
            },
          ]}
          onPress={handleOpenModal}
        >
          {/* Checkbox */}
          <Pressable style={styles.checkbox} onPress={handleToggleComplete}>
            <IconSymbol
              name={isCompleted ? "checkmark.circle.fill" : "circle"}
              size={28}
              color={isCompleted ? colors.success : colors.pending}
            />
          </Pressable>

          {/* Main Content */}
          <View style={styles.content}>
            <Text
              style={[
                styles.name,
                { color: colors.text },
                isCompleted && styles.completedText,
              ]}
              numberOfLines={1}
            >
              {exercise.name}
            </Text>
            <View style={styles.detailsRow}>
              <View
                style={[styles.badge, { backgroundColor: colors.tint + "20" }]}
              >
                <Text style={[styles.badgeText, { color: colors.tint }]}>
                  {exercise.sets} set
                </Text>
              </View>
              <View
                style={[
                  styles.badge,
                  { backgroundColor: colors.warning + "20" },
                ]}
              >
                <Text style={[styles.badgeText, { color: colors.warning }]}>
                  {repsDisplay} tekrar
                </Text>
              </View>
              <View
                style={[
                  styles.badge,
                  { backgroundColor: colors.success + "20" },
                ]}
              >
                <Text style={[styles.badgeText, { color: colors.success }]}>
                  {exercise.target_weight_kg} kg
                </Text>
              </View>
            </View>
            {exercise.note && (
              <Text
                style={[styles.note, { color: colors.textSecondary }]}
                numberOfLines={2}
              >
                💡 {exercise.note}
              </Text>
            )}
          </View>

          {/* Actual Values Indicator */}
          <View style={styles.actualContainer}>
            {hasActualValues && (
              <View style={styles.actualBadge}>
                <Text style={[styles.actualText, { color: colors.success }]}>
                  {display.main}
                </Text>
                <Text
                  style={[styles.actualReps, { color: colors.textSecondary }]}
                >
                  {display.sub}
                </Text>
              </View>
            )}
            <IconSymbol name="chevron.right" size={16} color={colors.pending} />
          </View>
        </Pressable>
      </Animated.View>

      {/* Edit Modal */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setIsModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setIsModalVisible(false)}
          />
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.backgroundCard },
            ]}
          >
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  {exercise.name}
                </Text>
                <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                  {exercise.sets} x {repsDisplay} @ {exercise.target_weight_kg}
                  kg
                </Text>
              </View>
              <Pressable
                style={styles.modalClose}
                onPress={() => setIsModalVisible(false)}
              >
                <IconSymbol
                  name="xmark.circle.fill"
                  size={28}
                  color={colors.pending}
                />
              </Pressable>
            </View>

            {/* Mode Toggle */}
            <View
              style={[
                styles.segmentedControl,
                { backgroundColor: colors.background },
              ]}
            >
              <Pressable
                style={[
                  styles.segmentButton,
                  !isAdvancedMode && { backgroundColor: colors.tint },
                ]}
                onPress={() => setIsAdvancedMode(false)}
              >
                <Text
                  style={[
                    styles.segmentText,
                    !isAdvancedMode
                      ? { color: "#fff" }
                      : { color: colors.textSecondary },
                  ]}
                >
                  Basit
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.segmentButton,
                  isAdvancedMode && { backgroundColor: colors.tint },
                ]}
                onPress={() => setIsAdvancedMode(true)}
              >
                <Text
                  style={[
                    styles.segmentText,
                    isAdvancedMode
                      ? { color: "#fff" }
                      : { color: colors.textSecondary },
                  ]}
                >
                  Detaylı
                </Text>
              </Pressable>
            </View>

            {/* Input Content */}
            <View style={styles.inputSection}>
              {!isAdvancedMode ? (
                // SIMPLE MODE
                <>
                  {/* Set with Stepper */}
                  <View style={styles.stepperRow}>
                    <Text style={[styles.stepperLabel, { color: colors.text }]}>
                      Set
                    </Text>
                    <View style={styles.stepperContainer}>
                      <Pressable
                        style={[
                          styles.stepperButton,
                          { backgroundColor: colors.error + "20" },
                        ]}
                        onPress={() => {
                          const current = parseInt(actualSets) || 0;
                          if (current > 1)
                            setActualSets((current - 1).toString());
                        }}
                      >
                        <IconSymbol
                          name="minus"
                          size={20}
                          color={colors.error}
                        />
                      </Pressable>
                      <TextInput
                        style={[
                          styles.stepperInput,
                          {
                            backgroundColor: colors.background,
                            color: colors.text,
                            borderColor: colors.border,
                          },
                        ]}
                        value={actualSets}
                        onChangeText={setActualSets}
                        keyboardType="number-pad"
                        textAlign="center"
                      />
                      <Pressable
                        style={[
                          styles.stepperButton,
                          { backgroundColor: colors.success + "20" },
                        ]}
                        onPress={() => {
                          const current = parseInt(actualSets) || 0;
                          setActualSets((current + 1).toString());
                        }}
                      >
                        <IconSymbol
                          name="plus"
                          size={20}
                          color={colors.success}
                        />
                      </Pressable>
                    </View>
                  </View>

                  {/* Tekrar with Stepper */}
                  <View style={styles.stepperRow}>
                    <Text style={[styles.stepperLabel, { color: colors.text }]}>
                      Tekrar
                    </Text>
                    <View style={styles.stepperContainer}>
                      <Pressable
                        style={[
                          styles.stepperButton,
                          { backgroundColor: colors.error + "20" },
                        ]}
                        onPress={() => {
                          const current = parseInt(actualReps) || 0;
                          if (current > 1)
                            setActualReps((current - 1).toString());
                        }}
                      >
                        <IconSymbol
                          name="minus"
                          size={20}
                          color={colors.error}
                        />
                      </Pressable>
                      <TextInput
                        style={[
                          styles.stepperInput,
                          {
                            backgroundColor: colors.background,
                            color: colors.text,
                            borderColor: colors.border,
                          },
                        ]}
                        value={actualReps}
                        onChangeText={setActualReps}
                        keyboardType="default"
                        textAlign="center"
                      />
                      <Pressable
                        style={[
                          styles.stepperButton,
                          { backgroundColor: colors.success + "20" },
                        ]}
                        onPress={() => {
                          const current = parseInt(actualReps) || 0;
                          setActualReps((current + 1).toString());
                        }}
                      >
                        <IconSymbol
                          name="plus"
                          size={20}
                          color={colors.success}
                        />
                      </Pressable>
                    </View>
                  </View>

                  {/* Ağırlık with Stepper */}
                  <View style={styles.stepperRow}>
                    <Text style={[styles.stepperLabel, { color: colors.text }]}>
                      Ağırlık (kg)
                    </Text>
                    <View style={styles.stepperContainer}>
                      <Pressable
                        style={[
                          styles.stepperButton,
                          { backgroundColor: colors.error + "20" },
                        ]}
                        onPress={() => {
                          const current =
                            parseFloat(actualWeight.replace(",", ".")) || 0;
                          if (current > 0)
                            setActualWeight(
                              (current - 2.5).toFixed(1).replace(".0", "")
                            );
                        }}
                      >
                        <IconSymbol
                          name="minus"
                          size={20}
                          color={colors.error}
                        />
                      </Pressable>
                      <TextInput
                        style={[
                          styles.stepperInput,
                          {
                            backgroundColor: colors.background,
                            color: colors.text,
                            borderColor: colors.border,
                          },
                        ]}
                        value={actualWeight}
                        onChangeText={setActualWeight}
                        keyboardType="decimal-pad"
                        textAlign="center"
                      />
                      <Pressable
                        style={[
                          styles.stepperButton,
                          { backgroundColor: colors.success + "20" },
                        ]}
                        onPress={() => {
                          const current =
                            parseFloat(actualWeight.replace(",", ".")) || 0;
                          setActualWeight(
                            (current + 2.5).toFixed(1).replace(".0", "")
                          );
                        }}
                      >
                        <IconSymbol
                          name="plus"
                          size={20}
                          color={colors.success}
                        />
                      </Pressable>
                    </View>
                  </View>
                </>
              ) : (
                // ADVANCED MODE
                <ScrollView style={{ maxHeight: 300 }}>
                  {logs.map((log, index) => (
                    <View
                      key={index}
                      style={[
                        styles.logRow,
                        { borderBottomColor: colors.border },
                      ]}
                    >
                      <Text
                        style={[
                          styles.logIndex,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {index + 1}
                      </Text>

                      <View style={styles.logInputContainer}>
                        <Text
                          style={[
                            styles.logLabel,
                            { color: colors.textSecondary },
                          ]}
                        >
                          Reps
                        </Text>
                        <TextInput
                          style={[
                            styles.logInput,
                            {
                              color: colors.text,
                              backgroundColor: colors.background,
                              borderColor: colors.border,
                            },
                          ]}
                          value={log.reps.toString()}
                          onChangeText={(val) =>
                            updateLog(index, { reps: val })
                          }
                          keyboardType="default"
                          textAlign="center"
                        />
                      </View>

                      <View style={styles.logInputContainer}>
                        <Text
                          style={[
                            styles.logLabel,
                            { color: colors.textSecondary },
                          ]}
                        >
                          Kg
                        </Text>
                        <TextInput
                          style={[
                            styles.logInput,
                            {
                              color: colors.text,
                              backgroundColor: colors.background,
                              borderColor: colors.border,
                            },
                          ]}
                          value={log.weight.toString()}
                          onChangeText={(val) =>
                            updateLog(index, {
                              weight: parseFloat(val.replace(",", ".")) || 0,
                            })
                          }
                          keyboardType="decimal-pad"
                          textAlign="center"
                        />
                      </View>

                      <Pressable
                        onPress={() => removeSet(index)}
                        style={{ padding: 8 }}
                      >
                        <IconSymbol
                          name="trash"
                          size={20}
                          color={colors.error}
                        />
                      </Pressable>
                    </View>
                  ))}

                  <Pressable
                    style={[styles.addSetButton, { borderColor: colors.tint }]}
                    onPress={addSet}
                  >
                    <IconSymbol name="plus" size={16} color={colors.tint} />
                    <Text style={[styles.addSetText, { color: colors.tint }]}>
                      Set Ekle
                    </Text>
                  </Pressable>
                </ScrollView>
              )}
            </View>

            {/* Note Input */}
            <View style={styles.noteSection}>
              <Text style={[styles.noteLabel, { color: colors.textSecondary }]}>
                📝 Not (isteğe bağlı)
              </Text>
              <TextInput
                style={[
                  styles.noteInput,
                  {
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
                value={noteText}
                onChangeText={setNoteText}
                placeholder="Omuz ağrısı, grip kullan, vb."
                placeholderTextColor={colors.pending}
                multiline
                numberOfLines={2}
              />
            </View>

            {/* Save Button */}
            <Pressable
              style={[styles.saveButton, { backgroundColor: colors.success }]}
              onPress={handleSave}
            >
              <IconSymbol name="checkmark.circle.fill" size={20} color="#fff" />
              <Text style={styles.saveButtonText}>Kaydet</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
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
  checkbox: {
    marginRight: Spacing.md,
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 6,
  },
  completedText: {
    textDecorationLine: "line-through",
    opacity: 0.7,
  },
  detailsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.xs,
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  note: {
    fontSize: 12,
    marginTop: 6,
    fontStyle: "italic",
    lineHeight: 16,
  },
  actualContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginLeft: Spacing.sm,
  },
  actualBadge: {
    alignItems: "flex-end",
  },
  actualText: {
    fontSize: 14,
    fontWeight: "700",
  },
  actualReps: {
    fontSize: 11,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  modalClose: {
    padding: Spacing.xs,
  },
  segmentedControl: {
    flexDirection: "row",
    borderRadius: BorderRadius.md,
    padding: 4,
    marginBottom: Spacing.md,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: BorderRadius.sm,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: "600",
  },
  targetInfo: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  targetLabel: {
    fontSize: 12,
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  targetValue: {
    fontSize: 16,
    fontWeight: "600",
  },
  inputSection: {
    marginBottom: Spacing.md,
  },
  inputSectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: Spacing.md,
  },
  inputRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  inputGroup: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "500",
    marginBottom: Spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  noteBox: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  noteBoxText: {
    fontSize: 13,
    fontWeight: "500",
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  // Stepper styles
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  stepperLabel: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  stepperContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  stepperInput: {
    width: 70,
    height: 44,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    fontSize: 18,
    fontWeight: "700",
  },
  logRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
    borderBottomWidth: 1,
    paddingBottom: Spacing.sm,
  },
  logIndex: {
    width: 30,
    fontSize: 14,
    fontWeight: "600",
  },
  logInputContainer: {
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
  logLabel: {
    fontSize: 10,
    marginBottom: 2,
  },
  logInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    padding: 8,
    fontSize: 16,
    fontWeight: "600",
  },
  addSetButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.sm,
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: BorderRadius.md,
    marginTop: Spacing.sm,
  },
  addSetText: {
    fontWeight: "600",
    marginLeft: 4,
  },
  noteSection: {
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  noteLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    fontSize: 14,
    minHeight: 60,
    textAlignVertical: "top",
  },
});
