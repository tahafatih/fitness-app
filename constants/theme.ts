/**
 * Fitness App Theme
 * Dark mode focused, premium design with gradient accents
 */

import { Platform } from "react-native";

// Accent gradient colors
export const Gradients = {
  primary: ["#667eea", "#764ba2"], // Purple to Violet
  energy: ["#f093fb", "#f5576c"], // Pink to Red
  success: ["#4ade80", "#22c55e"], // Green shades
  fire: ["#fb923c", "#ea580c"], // Orange to Red-Orange
};

export const Colors = {
  light: {
    text: "#11181C",
    textSecondary: "#687076",
    background: "#f8fafc",
    backgroundCard: "#ffffff",
    backgroundCardHover: "#f1f5f9",
    tint: "#667eea",
    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: "#667eea",
    border: "#e2e8f0",
    // Status colors
    success: "#22c55e",
    warning: "#f59e0b",
    error: "#ef4444",
    pending: "#94a3b8",
  },
  dark: {
    text: "#f1f5f9",
    textSecondary: "#94a3b8",
    background: "#0f172a",
    backgroundCard: "#1e293b",
    backgroundCardHover: "#334155",
    tint: "#818cf8",
    icon: "#94a3b8",
    tabIconDefault: "#64748b",
    tabIconSelected: "#818cf8",
    border: "#334155",
    // Status colors
    success: "#4ade80",
    warning: "#fbbf24",
    error: "#f87171",
    pending: "#64748b",
  },
};

// Workout type badge colors
export const WorkoutTypeColors: Record<string, { bg: string; text: string }> = {
  PUSH: { bg: "#dc2626", text: "#fef2f2" },
  PULL: { bg: "#2563eb", text: "#eff6ff" },
  LEGS: { bg: "#16a34a", text: "#f0fdf4" },
  UPPER: { bg: "#9333ea", text: "#faf5ff" },
  LOWER: { bg: "#ea580c", text: "#fff7ed" },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
