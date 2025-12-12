
export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  attachments?: {
    type: 'image' | 'video' | 'audio';
    url: string; // Object URL for preview
  }[];
  audioData?: string; // Cached Base64 audio data
}

export interface AppState {
  status: 'idle' | 'analyzing' | 'ready' | 'error';
  errorMessage?: string;
}

export enum ChefMode {
  TACTICAL = 'TACTICAL', // Strict, efficient
  COMFORT = 'COMFORT',   // Warm, encouraging
  EXPT = 'EXPERIMENTAL'  // Creative, risky
}

export interface SavedRecipe {
  id: string;
  title: string;
  content: string;
  timestamp: number;
}

export interface DailyMacros {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface UserGoal {
  currentWeight: number;
  targetWeight: number;
  dailyCalories: number;
  dailyProtein: number; // grams
  dailyCarbs: number;   // grams
  dailyFats: number;    // grams
  streak: number;
}

export interface ProgressDataPoint {
  date: string; // ISO date YYYY-MM-DD
  calories: number;
  weight: number;
}

// --- LIFE OS & MEMORY TYPES ---

export interface UserMemory {
  spiceTolerance: 'Low' | 'Medium' | 'High' | 'Insane';
  favoriteSnacks: string[];
  dislikedFoods: string[];
  gutTriggers: string[]; // Foods causing issues
  allergies: string[];
  cookingSpeed: 'Fast' | 'Relaxed' | 'Precise';
  typicalEatingTimes: {
    breakfast: string;
    lunch: string;
    dinner: string;
  };
}

export interface BiometricLog {
  date: string;
  mood: number; // 1-10
  energy: number; // 1-10
  gutHealthScore: number; // 1-100
  sleepQuality: number; // 1-10
}

export interface WeeklyPlanItem {
  day: string;
  mealType: 'Breakfast' | 'Lunch' | 'Dinner';
  recipeName: string;
  calories: number;
  isOrdered: boolean;
}

export interface Insight {
  id: string;
  type: 'warning' | 'optimization' | 'habit';
  text: string;
  impactScore: 'High' | 'Medium' | 'Low';
}

// --- GAMING MODE TYPES ---

export interface UserGamification {
  level: number;
  currentXP: number;
  nextLevelXP: number;
  title: string; // e.g., "Kitchen Novice"
  totalRecipesCooked: number;
  streakDays: number;
}

export interface Quest {
  id: string;
  label: string;
  xpReward: number;
  isCompleted: boolean;
  type: 'scan' | 'cook' | 'log' | 'save';
  targetCount: number;
  currentCount: number;
}

export interface UnlockablePerk {
  levelReq: number;
  name: string;
  description: string;
  icon: string; // Lucide icon name or emoji
  isUnlocked: boolean;
}

// --- AGENT TYPES ---

export interface Expense {
  id: string;
  item: string;
  amount: number;
  category: 'Groceries' | 'Dining Out' | 'Snacks';
  date: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  category: string;
  isPurchased: boolean;
}

export interface AgentNotification {
  id: string;
  title: string;
  time: string;
  type: 'reminder' | 'alert' | 'suggestion';
}

export interface Ingredient {
  id: string;
  name: string;
  quantity: string;
  expiryDate: string; // YYYY-MM-DD
  category: 'Dairy' | 'Produce' | 'Meat' | 'Pantry';
}

export interface AgentThought {
  id: string;
  text: string;
  type: 'expiry' | 'hunger' | 'health' | 'budget' | 'suggestion';
  timestamp: number;
}
