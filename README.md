# 🏋️ Fitness Tracker

A modern, high-performance React Native mobile app for personal workout tracking.

![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-61DAFB?style=for-the-badge&logo=react&logoColor=black)

## ✨ Features

- 📊 **Progress Charts** - Track your strength gains with 1RM analysis
- 📅 **Workout History** - Calendar view of completed workouts
- 🏆 **Hybrid Logging** - Simple or detailed set-by-set tracking
- 📝 **Exercise Notes** - Add reminders for each exercise
- 🌙 **Dark Mode** - Modern, eye-friendly dark theme
- 📤 **Import/Export** - Share programs via JSON

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Emulator

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd fitness-app

# Install dependencies
npm install

# Start the development server
npx expo start
```

### Running on Device

```bash
# iOS Simulator
npm run ios

# Android Emulator
npm run android

# Physical Device (Development Build)
npx expo run:ios --device
npx expo run:android --device
```

## 📱 Usage

1. **Import a Program**: Go to Settings tab and paste your workout JSON
2. **Track Workouts**: Tap an exercise to log sets, reps, and weight
3. **Complete Days**: Mark exercises done and finish the workout
4. **View Progress**: Check the History tab for charts and calendar

## 📄 Program JSON Format

```json
{
  "user": "Your Name",
  "week_number": 1,
  "start_date": "2026-01-06",
  "program_type": "PPL",
  "goals": {
    "focus": "Strength",
    "cardio_goal_min": 20
  },
  "days": [
    {
      "day": "Monday",
      "type": "PUSH",
      "exercises": [
        {
          "name": "Bench Press",
          "sets": 4,
          "reps": 8,
          "target_weight_kg": 80
        }
      ]
    }
  ]
}
```

> ⚠️ **Important**: `start_date` should be set to the Monday of your training week.

## 🛠️ Tech Stack

- **Framework**: Expo (Managed Workflow)
- **Language**: TypeScript
- **State**: React Context + AsyncStorage
- **Animations**: React Native Reanimated
- **Charts**: react-native-gifted-charts
- **Calendar**: react-native-calendars

## 📂 Project Structure

```
├── app/                    # Expo Router pages
│   ├── (tabs)/             # Tab screens (Program, History, Settings)
│   └── _layout.tsx         # Root layout
├── components/             # UI components
│   ├── history/            # Chart, Calendar
│   ├── ui/                 # Icons, basic elements
│   └── workout/            # DayCard, ExerciseRow
├── context/                # WorkoutContext (global state)
├── constants/              # Colors, spacing, theme
├── lib/                    # AsyncStorage helpers
└── types/                  # TypeScript definitions
```

## 📝 License

MIT

---

Built with ❤️ using Expo & React Native
