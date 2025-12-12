
# ChefOS // Culinary Tactical Unit

**ChefOS** is an elite, multimodal kitchen assistant powered by **Google Gemini 2.5**. It transforms the cooking experience into a tactical operation, combining real-time computer vision, agentic reasoning, and gamification to help users cook better, waste less, and track nutrition.

![ChefOS UI](https://placehold.co/800x450/0c0c0e/E23744?text=ChefOS+Tactical+Interface)

## 🚀 Key Features Implemented

### 1. Multimodal Intelligence (The "Eyes & Ears")
- **Visual Analysis**: Users can upload images of ingredients or fridge contents. ChefOS identifies them and generates recipes instantly.
- **Voice Command**: Full speech-to-text integration for hands-free operation in the kitchen.
- **Gemini Multimodal Live**: A real-time video and audio session where the AI "sees" what you are cooking through the camera and provides step-by-step guidance, safety warnings, and status checks (e.g., "Is this chicken cooked?").

### 2. Agentic "Brain" & Proactive Thinking
- **Life OS Dashboard**: A centralized hub (`AgentDashboard.tsx`) that tracks:
  - **Smart Inventory**: Tracks ingredient expiry dates and suggests recipes to reduce waste.
  - **Financials**: Monitors weekly grocery spending vs budget.
  - **Weekly Planning**: Auto-generates meal plans based on goals.
- **Background Reasoning**: The app simulates an "Agent Thought Loop" that proactively checks inventory states and user hunger levels to generate toast notifications (e.g., "Spinach expiring in 24h").

### 3. Gamified Cooking System
- **XP & Leveling**: Users earn XP for scanning food, cooking meals, and logging macros (`GamificationPanel.tsx`).
- **Quests**: Daily challenges (e.g., "Log a High Protein Meal") to encourage healthy habits.
- **Unlockable Perks**: Visual progression system (e.g., unlocking "Macro Vision").

### 4. Tactical UI & UX (Mobile Optimized)
- **Cyberpunk/Tactical Aesthetic**: Dark mode, neon accents, and monospaced fonts for a professional tool feel.
- **Mobile-First**:
  - `100dvh` layout to prevent mobile browser toolbar issues.
  - Overscroll blocking to prevent "rubber-banding".
  - Touch-optimized inputs and floating action buttons.
- **Macro Visualization**: Dynamic SVG rings for protein, carbs, and fats.
- **Interactive Timers**: Parsed automatically from recipe generation into a clickable countdown board.

### 5. Robust Engineering
- **Network Resilience**: Custom retry logic (`withRetry`) in `geminiService.ts` to handle API flakiness or network drops.
- **Empty State Handling**: Filters empty history messages to prevent API `400` errors.
- **Safe Parsing**: Fallback mechanisms for JSON parsing when the AI generates structured data (timers, macros).

---

## 🛠 Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS (with Typography plugin), Lucide React Icons
- **AI Core**: `@google/genai` SDK (v1beta)
  - **Text/Image**: `gemini-2.5-flash`
  - **TTS**: `gemini-2.5-flash-preview-tts`
  - **Real-time**: `gemini-2.5-flash-native-audio-preview-09-2025`
- **Audio**: Web Audio API (PCM decoding/encoding for Live API)

---

## ⚡ Setup & Installation

1. **Clone the repository**
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Set API Key**:
   Create a `.env` file in the root:
   ```env
   API_KEY=your_google_gemini_api_key_here
   ```
4. **Run Development Server**:
   ```bash
   npm run dev
   ```

## 🧠 System Prompts

The AI is governed by two distinct "Personas" defined in `geminiService.ts`:

1.  **ChefOS (Tactical)**: Focuses on execution, concise instructions, and generating "Battle Plans" (Recipes).
2.  **Bio-Scanner (Medical)**: Focuses on precise nutritional breakdown, identifying hidden calories in complex dishes (specifically optimized for Indian/Global cuisine).

## 📱 Mobile Optimization Details

- **Touch Action**: `manipulation` enabled to remove 300ms tap delay.
- **Viewport**: `viewport-fit=cover` and `user-scalable=no` for an app-like feel.
- **Scroll**: Custom scrollbar hiding (`.no-scrollbar`) with maintained functionality for clean UI.

---

*Made for the Google Gemini Hackathon.*
