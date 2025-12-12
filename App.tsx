
import React, { useState, useRef, useEffect } from 'react';
import InputConsole from './components/InputConsole';
import ChatMessage from './components/ChatMessage';
import LiveSession from './components/LiveSession';
import SavedRecipesPanel from './components/SavedRecipesPanel';
import AgentDashboard from './components/AgentDashboard';
import SettingsPanel from './components/SettingsPanel';
import GamificationPanel from './components/GamificationPanel';
import XPNotification from './components/XPNotification';

import { streamChefResponse, generateSpeechFromText } from './services/geminiService';
import { ChatMessage as ChatMessageType, DailyMacros, UserGoal, ProgressDataPoint, BiometricLog, WeeklyPlanItem, Insight, UserMemory, UserGamification, Quest, UnlockablePerk, Expense, GroceryItem, AgentNotification, Ingredient, AgentThought } from './types';
import { ChefHat, Globe, Zap, Square, User, Trophy } from 'lucide-react';

const LANGUAGES = ['English', 'Hinglish', 'Hindi', 'Spanish', 'French'];

const DEFAULT_GOAL: UserGoal = {
    currentWeight: 75.0,
    targetWeight: 70.0,
    dailyCalories: 2500,
    dailyProtein: 150,
    dailyCarbs: 250,
    dailyFats: 70,
    streak: 12
};

const DEFAULT_STATS: DailyMacros = {
    calories: 1250,
    protein: 85,
    carbs: 110,
    fats: 40
};

// --- GAMIFICATION DEFAULTS ---
const DEFAULT_GAME_STATE: UserGamification = {
    level: 1,
    currentXP: 350,
    nextLevelXP: 1000,
    title: 'Kitchen Novice',
    totalRecipesCooked: 5,
    streakDays: 3
};

const DEFAULT_QUESTS: Quest[] = [
    { id: 'q1', label: 'Scan 3 Ingredients', xpReward: 50, isCompleted: false, type: 'scan', targetCount: 3, currentCount: 1 },
    { id: 'q2', label: 'Log a High Protein Meal', xpReward: 100, isCompleted: false, type: 'log', targetCount: 1, currentCount: 0 },
    { id: 'q3', label: 'Archive a Tactical Plan', xpReward: 30, isCompleted: true, type: 'save', targetCount: 1, currentCount: 1 },
];

const DEFAULT_PERKS: UnlockablePerk[] = [
    { levelReq: 2, name: 'Macro Vision', description: 'Unlock detailed micronutrient breakdown in Bio-Scan.', icon: 'Eye', isUnlocked: false },
    { levelReq: 5, name: 'Chef Mode: EXPERIMENTAL', description: 'Unlock a new AI personality trait that generates wild fusion recipes.', icon: 'Flame', isUnlocked: false },
    { levelReq: 10, name: 'Neural Sync', description: 'Connect with Google Fit/Apple Health (Simulation).', icon: 'Activity', isUnlocked: false },
];

// --- MOCK LIFE OS DATA ---
const MOCK_BIOMETRICS: BiometricLog[] = [
    { date: 'Mon', mood: 7, energy: 6, gutHealthScore: 80, sleepQuality: 7 },
    { date: 'Tue', mood: 8, energy: 8, gutHealthScore: 82, sleepQuality: 8 },
    { date: 'Wed', mood: 6, energy: 4, gutHealthScore: 78, sleepQuality: 5 },
    { date: 'Thu', mood: 7, energy: 7, gutHealthScore: 81, sleepQuality: 7 },
    { date: 'Fri', mood: 9, energy: 9, gutHealthScore: 85, sleepQuality: 9 },
    { date: 'Sat', mood: 8, energy: 8, gutHealthScore: 84, sleepQuality: 8 },
    { date: 'Sun', mood: 8, energy: 7, gutHealthScore: 84, sleepQuality: 8 },
];

const MOCK_WEEKLY_PLAN: WeeklyPlanItem[] = [
    { day: 'MON', mealType: 'Breakfast', recipeName: 'Oats & Chia Pudding', calories: 450, isOrdered: true },
    { day: 'MON', mealType: 'Lunch', recipeName: 'Grilled Chicken Salad', calories: 600, isOrdered: true },
    { day: 'TUE', mealType: 'Dinner', recipeName: 'Lemon Herb Salmon', calories: 550, isOrdered: true },
    { day: 'WED', mealType: 'Lunch', recipeName: 'Quinoa Power Bowl', calories: 500, isOrdered: false },
    { day: 'THU', mealType: 'Dinner', recipeName: 'Tofu Stir Fry', calories: 480, isOrdered: false },
];

const MOCK_INSIGHTS: Insight[] = [
    { id: '1', type: 'warning', text: 'Late-night snacking detected on Wednesday caused sleep disruption.', impactScore: 'High' },
    { id: '2', type: 'habit', text: 'Consistent protein intake at breakfast has improved morning focus.', impactScore: 'Medium' },
    { id: '3', type: 'optimization', text: 'Switching to complex carbs at lunch prevents your 3PM crash.', impactScore: 'High' },
];

// --- AGENT MOCK DATA ---
const MOCK_EXPENSES: Expense[] = [
    { id: '1', item: 'Whole Foods Market', category: 'Groceries', amount: 85.50, date: 'Oct 24' },
    { id: '2', item: 'Sushi Bistro', category: 'Dining Out', amount: 42.00, date: 'Oct 22' },
    { id: '3', item: 'Local Farmers Market', category: 'Groceries', amount: 30.25, date: 'Oct 20' },
];

const MOCK_GROCERIES: GroceryItem[] = [
    { id: '1', name: 'Almond Milk (Unsweetened)', category: 'Dairy', isPurchased: true },
    { id: '2', name: 'Chicken Breast (1kg)', category: 'Meat', isPurchased: false },
    { id: '3', name: 'Spinach', category: 'Produce', isPurchased: false },
    { id: '4', name: 'Quinoa', category: 'Grains', isPurchased: false },
    { id: '5', name: 'Greek Yogurt', category: 'Dairy', isPurchased: true },
];

const MOCK_NOTIFICATIONS: AgentNotification[] = [
    { id: '1', title: 'Defrost Chicken', time: '2:00 PM', type: 'reminder' },
    { id: '2', title: 'Submit Weekly Report', time: 'Tomorrow', type: 'alert' },
];

// Mock Inventory Date relative to "Today"
const today = new Date();
const formatDate = (daysAdd: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + daysAdd);
    return d.toISOString().split('T')[0];
};

const MOCK_INVENTORY: Ingredient[] = [
    { id: '1', name: 'Spinach', quantity: '200g', expiryDate: formatDate(1), category: 'Produce' }, // Expires in 1 day
    { id: '2', name: 'Milk (Full Cream)', quantity: '1L', expiryDate: formatDate(2), category: 'Dairy' },
    { id: '3', name: 'Eggs', quantity: '6 pcs', expiryDate: formatDate(6), category: 'Pantry' },
    { id: '4', name: 'Whole Wheat Bread', quantity: '1 Loaf', expiryDate: formatDate(0), category: 'Pantry' }, // Expires today
    { id: '5', name: 'Chicken Breast', quantity: '500g', expiryDate: formatDate(3), category: 'Meat' },
];

// --- MOCK MEMORY ---
const DEFAULT_MEMORY: UserMemory = {
    spiceTolerance: 'High',
    favoriteSnacks: ['Greek Yogurt', 'Dark Chocolate', 'Almonds'],
    dislikedFoods: ['Mushrooms', 'Eggplant'],
    gutTriggers: ['Dairy (Heavy Cream)', 'Kidney Beans'],
    allergies: ['Peanuts'],
    cookingSpeed: 'Fast',
    typicalEatingTimes: {
        breakfast: '08:00 AM',
        lunch: '01:30 PM',
        dinner: '08:30 PM'
    }
};

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessageType[]>([]); 
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);
  
  // Modals
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [showSavedRecipes, setShowSavedRecipes] = useState(false);
  const [showAgentDashboard, setShowAgentDashboard] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showGamification, setShowGamification] = useState(false);
  
  const [dailyStats, setDailyStats] = useState<DailyMacros>(DEFAULT_STATS);
  const [userGoal, setUserGoal] = useState<UserGoal>(DEFAULT_GOAL);
  const [history, setHistory] = useState<ProgressDataPoint[]>([]);
  const [userMemory, setUserMemory] = useState<UserMemory>(DEFAULT_MEMORY);
  const [inventory, setInventory] = useState<Ingredient[]>(MOCK_INVENTORY);

  // Agent State
  const [currentThought, setCurrentThought] = useState<AgentThought | null>(null);
  const [lastMealTime, setLastMealTime] = useState<number>(Date.now() - 5 * 60 * 60 * 1000); // 5 hours ago

  // Gamification State
  const [gamification, setGamification] = useState<UserGamification>(DEFAULT_GAME_STATE);
  const [quests, setQuests] = useState<Quest[]>(DEFAULT_QUESTS);
  const [xpNotification, setXpNotification] = useState<{ xp: number, reason: string } | null>(null);

  useEffect(() => {
      const loadedStats = localStorage.getItem('chefos_daily_stats');
      const loadedGoal = localStorage.getItem('chefos_user_goal');
      const loadedHistory = localStorage.getItem('chefos_history');
      const loadedMemory = localStorage.getItem('chefos_memory');
      const loadedGame = localStorage.getItem('chefos_gamification');

      if (loadedStats) setDailyStats(JSON.parse(loadedStats));
      if (loadedGoal) setUserGoal(JSON.parse(loadedGoal));
      if (loadedHistory) setHistory(JSON.parse(loadedHistory));
      if (loadedMemory) setUserMemory(JSON.parse(loadedMemory));
      if (loadedGame) setGamification(JSON.parse(loadedGame));
      
      if (!loadedHistory || JSON.parse(loadedHistory).length === 0) {
          setHistory([
             { date: '2023-10-01', weight: 78, calories: 2400 },
             { date: '2023-10-05', weight: 77.5, calories: 2300 },
             { date: '2023-10-10', weight: 76.8, calories: 2200 },
             { date: '2023-10-15', weight: 76.2, calories: 2450 },
             { date: '2023-10-20', weight: 75.5, calories: 2100 },
          ]);
      }
  }, []);

  useEffect(() => { localStorage.setItem('chefos_daily_stats', JSON.stringify(dailyStats)); }, [dailyStats]);
  useEffect(() => { localStorage.setItem('chefos_user_goal', JSON.stringify(userGoal)); }, [userGoal]);
  useEffect(() => { localStorage.setItem('chefos_history', JSON.stringify(history)); }, [history]);
  useEffect(() => { localStorage.setItem('chefos_memory', JSON.stringify(userMemory)); }, [userMemory]);
  useEffect(() => { localStorage.setItem('chefos_gamification', JSON.stringify(gamification)); }, [gamification]);

  // Handle Body Background Color for Overscroll
  useEffect(() => {
    document.body.style.backgroundColor = isDarkMode ? '#0c0c0e' : '#f3f4f6';
  }, [isDarkMode]);

  // --- PROACTIVE BRAIN LOOP ---
  // Simulates the agent "Thinking" in the background
  useEffect(() => {
      const thoughts: AgentThought[] = [
          { id: 't1', text: "Spinach is expiring in 24h. Recommend: Palak Paneer or Green Smoothie.", type: 'expiry', timestamp: Date.now() },
          { id: 't2', text: "User hasn't logged a meal in 5 hours. Energy levels may be dropping.", type: 'hunger', timestamp: Date.now() },
          { id: 't3', text: "Detected Eggs + Bread in stock. French Toast is a viable quick option.", type: 'suggestion', timestamp: Date.now() },
          { id: 't4', text: "Yesterday's fat intake was high. Suggesting lean protein for dinner.", type: 'health', timestamp: Date.now() },
      ];

      let index = 0;
      // Cycle thoughts every 8 seconds for demo purposes
      const interval = setInterval(() => {
          // Logic to pick the most relevant thought
          const now = Date.now();
          const expiringItem = inventory.find(i => {
              const exp = new Date(i.expiryDate).getTime();
              const diff = exp - now;
              return diff < 48 * 60 * 60 * 1000 && diff > 0; // Less than 48h
          });

          if (expiringItem && Math.random() > 0.6) {
             setCurrentThought({
                 id: Date.now().toString(),
                 text: `CRITICAL: ${expiringItem.name} expires soon. Use it today to avoid waste.`,
                 type: 'expiry',
                 timestamp: now
             });
          } else if ((now - lastMealTime > 6 * 60 * 60 * 1000) && Math.random() > 0.5) {
             setCurrentThought({
                 id: Date.now().toString(),
                 text: "Metabolic Alert: Fasting window exceeded (>6h). Suggesting complex carbs.",
                 type: 'hunger',
                 timestamp: now
             });
          } else {
             // Fallback to rotating generic thoughts
             setCurrentThought(thoughts[index]);
             index = (index + 1) % thoughts.length;
          }
      }, 8000);

      return () => clearInterval(interval);
  }, [inventory, lastMealTime]);


  const awardXP = (amount: number, reason: string, type: 'scan' | 'cook' | 'log' | 'save') => {
      setGamification(prev => {
          let newXP = prev.currentXP + amount;
          let newLevel = prev.level;
          let newNext = prev.nextLevelXP;

          // Level Up Logic
          if (newXP >= newNext) {
              newXP = newXP - newNext;
              newLevel += 1;
              newNext = Math.floor(newNext * 1.5);
              // Trigger Level Up Modal? For now just XP notification handles it implicitly by big numbers
              setXpNotification({ xp: amount, reason: `LEVEL UP! RANK ${newLevel}` });
          } else {
              setXpNotification({ xp: amount, reason });
          }

          return { ...prev, level: newLevel, currentXP: newXP, nextLevelXP: newNext };
      });

      // Update Quests
      setQuests(prev => prev.map(q => {
          if (!q.isCompleted && q.type === type) {
              const newCount = q.currentCount + 1;
              if (newCount >= q.targetCount) {
                  // Quest Completed! Award Bonus XP
                  setTimeout(() => setXpNotification({ xp: q.xpReward, reason: `QUEST COMPLETE: ${q.label}` }), 3000);
                  setGamification(g => ({ ...g, currentXP: g.currentXP + q.xpReward }));
                  return { ...q, currentCount: newCount, isCompleted: true };
              }
              return { ...q, currentCount: newCount };
          }
          return q;
      }));
  };

  const chatEndRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const scrollToBottom = () => {
    // Slight delay to allow DOM render on mobile
    setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 100);
  };

  useEffect(() => { scrollToBottom(); }, [messages, isProcessing]);

  const parseAndApplyNutritionData = (text: string) => {
     const calorieMatch = text.match(/\|\s*\*\*?TOTAL CALORIES\*\*?\s*\|\s*\*\*?([\d\.]+)\s*(?:kcal)?\*\*?\s*\|/i);
     const proteinMatch = text.match(/\|\s*\*\*?TOTAL PROTEIN\*\*?\s*\|\s*\*\*?([\d\.]+)\s*g\*\*?\s*\|/i);
     const carbsMatch = text.match(/\|\s*Carbs.*\|\s*([\d\.]+)\s*g\s*\|/i);
     const fatsMatch = text.match(/\|\s*Fats.*\|\s*([\d\.]+)\s*g\s*\|/i);

     if (calorieMatch || proteinMatch) {
         const newCals = calorieMatch ? parseFloat(calorieMatch[1]) : 0;
         const newPro = proteinMatch ? parseFloat(proteinMatch[1]) : 0;
         const newCarbs = carbsMatch ? parseFloat(carbsMatch[1]) : 0;
         const newFats = fatsMatch ? parseFloat(fatsMatch[1]) : 0;

         setDailyStats(prev => ({
             calories: prev.calories + newCals,
             protein: prev.protein + newPro,
             carbs: prev.carbs + newCarbs,
             fats: prev.fats + newFats,
         }));
         setLastMealTime(Date.now()); // Update meal time on log
         return true;
     }
     return false;
  };

  const stopAudio = () => {
    if (audioSourceRef.current) {
      try { audioSourceRef.current.stop(); } catch (e) {}
      audioSourceRef.current = null;
    }
    setIsAudioPlaying(false);
    setActiveMessageId(null);
  };

  const playAudio = async (base64String: string, messageId: string) => {
    try {
      stopAudio();
      const sampleRate = 24000;
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate });
      }
      
      const audioContext = audioContextRef.current;
      if (audioContext.state === 'suspended') await audioContext.resume();
      
      const binaryString = atob(base64String);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
      
      const dataInt16 = new Int16Array(bytes.buffer);
      const buffer = audioContext.createBuffer(1, dataInt16.length, sampleRate);
      const channelData = buffer.getChannelData(0);
      for (let i = 0; i < channelData.length; i++) channelData[i] = dataInt16[i] / 32768.0;

      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContext.destination);
      source.onended = () => {
        setIsAudioPlaying(false);
        setActiveMessageId(null);
        audioSourceRef.current = null;
      };

      audioSourceRef.current = source;
      source.start(0);
      setIsAudioPlaying(true);
      setActiveMessageId(messageId);

    } catch (e) {
      console.error("Audio Playback Error", e);
      setIsAudioPlaying(false);
      setActiveMessageId(null);
    }
  };

  const handleManualPlayAudio = async (text: string, msgId: string) => {
      const targetMessage = messages.find(m => m.id === msgId);
      if (targetMessage?.audioData) {
          playAudio(targetMessage.audioData, msgId);
          return;
      }

      const audioBase64 = await generateSpeechFromText(text);
      if (audioBase64) {
          setMessages(prev => prev.map(m => m.id === msgId ? { ...m, audioData: audioBase64 } : m));
          playAudio(audioBase64, msgId);
      } else {
          alert("Audio data could not be generated.");
      }
  };

  const handleInputReady = async (media: any[], text: string, isNutritionMode: boolean) => {
    const isVerificationCheck = text.toLowerCase().includes('done') || text.toLowerCase().includes('complete') || text.toLowerCase().includes('verify');
    let finalPrompt = text;
    if (isVerificationCheck && text.length < 50) {
        finalPrompt = `${text}. ANALYZE STATUS: Is the recipe complete? Check for visual cues and audio. Provide completion % and next steps.`;
    }

    // --- XP TRIGGERS ---
    if (media.length > 0 && isNutritionMode) {
        awardXP(15, "BIO-SCAN COMPLETE", 'scan');
    } else if (text) {
        awardXP(10, "TACTICAL COMMAND", 'cook'); // Generic interaction XP
    }

    const userMsgId = Date.now().toString();
    const userMsg: ChatMessageType = {
      id: userMsgId,
      role: 'user',
      text: text || (media.length > 0 ? (isNutritionMode ? "*Initiating Bio-Scan...*" : isVerificationCheck ? "*Checking Status...*" : "*Uploading Visuals...*") : ""),
      timestamp: Date.now(),
      attachments: media.map(m => ({ type: m.type, url: m.dataUrl }))
    };

    setMessages(prev => [...prev, userMsg]);
    setIsProcessing(true);

    try {
      const history = messages.map(m => ({ role: m.role, text: m.text }));
      const modelMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: modelMsgId, role: 'model', text: "", timestamp: Date.now() }]);

      let fullText = "";
      for await (const chunk of streamChefResponse(finalPrompt, media, history, userMemory, selectedLanguage, isNutritionMode)) {
          fullText += chunk;
          setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, text: fullText } : m));
      }

      if (isNutritionMode) { parseAndApplyNutritionData(fullText); }

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "Connection interrupted. Please retry.", timestamp: Date.now() }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLogMeal = (msgId: string) => {
      const msg = messages.find(m => m.id === msgId);
      if (msg) {
          const success = parseAndApplyNutritionData(msg.text);
          if (success) {
              awardXP(50, "FUEL LOGGED", 'log');
          } else {
              alert("No macro data found in this plan.");
          }
      }
  };

  return (
    <div className={`flex flex-col h-[100dvh] w-full overflow-hidden font-sans selection:bg-chef-primary selection:text-white relative transition-colors duration-300 ${isDarkMode ? 'bg-chef-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
      
      {/* XP Notification Overlay */}
      {xpNotification && (
          <XPNotification 
             xp={xpNotification.xp} 
             reason={xpNotification.reason} 
             onComplete={() => setXpNotification(null)} 
          />
      )}

      {isLiveMode && <LiveSession onClose={() => setIsLiveMode(false)} language={selectedLanguage} />}
      {showSavedRecipes && <SavedRecipesPanel onClose={() => setShowSavedRecipes(false)} />}
      
      {/* AGENT DASHBOARD REPLACES OLD PLAN PANEL */}
      {showAgentDashboard && (
          <AgentDashboard 
            onClose={() => setShowAgentDashboard(false)} 
            weeklyPlan={MOCK_WEEKLY_PLAN}
            expenses={MOCK_EXPENSES}
            groceries={MOCK_GROCERIES}
            notifications={MOCK_NOTIFICATIONS}
            insights={MOCK_INSIGHTS}
            inventory={inventory}
          />
      )}
      
      {showSettings && (
          <SettingsPanel 
              onClose={() => setShowSettings(false)} 
              memory={userMemory} 
              isDarkMode={isDarkMode} 
              onToggleTheme={() => setIsDarkMode(!isDarkMode)} 
          />
      )}
      
      {showGamification && (
          <GamificationPanel 
            onClose={() => setShowGamification(false)} 
            gamification={gamification}
            quests={quests}
            perks={DEFAULT_PERKS}
          />
      )}

      {/* Modern Professional Header */}
      <header className="fixed top-0 left-0 right-0 z-40 h-16 px-6 flex items-center justify-between pointer-events-none">
        {/* Logo Area */}
        <div className="flex items-center gap-2 pointer-events-auto bg-black/40 backdrop-blur-md p-2 rounded-2xl border border-white/5 shadow-lg mt-4">
          <div className="w-8 h-8 bg-chef-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-chef-primary/20">
            <ChefHat size={18} />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-white pr-2">Meal<span className="text-chef-primary">OS</span></h1>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3 pointer-events-auto mt-4">
             
             {/* Level Badge (Trigger Gamification Panel) */}
             <button 
                onClick={() => setShowGamification(true)}
                className="hidden sm:flex items-center gap-2 bg-black/40 backdrop-blur-md rounded-full pl-2 pr-3 py-1.5 border border-chef-accent/20 hover:border-chef-accent/50 transition-colors shadow-lg group"
             >
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-chef-accent to-red-500 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
                    {gamification.level}
                </div>
                <div className="flex flex-col items-start leading-none">
                    <span className="text-[8px] text-chef-accent font-bold">LVL</span>
                    <span className="text-[10px] text-gray-300 font-mono">{gamification.currentXP} XP</span>
                </div>
             </button>

             {/* Language Pill */}
             <div className="hidden sm:flex items-center gap-1 bg-black/40 backdrop-blur-md rounded-full px-3 py-1.5 border border-white/5 hover:border-white/20 transition-colors shadow-lg">
                <Globe size={12} className="text-chef-muted" />
                <select 
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer text-gray-300 hover:text-white"
                >
                    {LANGUAGES.map(lang => <option key={lang} value={lang} className="bg-chef-900">{lang}</option>)}
                </select>
            </div>

            {/* User/Settings Button */}
            <button 
                onClick={() => setShowSettings(true)}
                className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all shadow-lg"
            >
                <User size={18} />
            </button>
            
            {isAudioPlaying && (
              <button onClick={stopAudio} className="w-10 h-10 rounded-full bg-chef-alert text-white flex items-center justify-center animate-pulse shadow-lg">
                <Square size={14} fill="currentColor" />
              </button>
            )}
        </div>
      </header>

      {/* Scrollable Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden pt-24 pb-32 px-4 sm:px-6 no-scrollbar scroll-smooth w-full overscroll-contain">
        <div className="max-w-3xl mx-auto space-y-6">
          
          {/* Empty State */}
          {messages.length === 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-20">
                 <div className="w-24 h-24 bg-gradient-to-br from-chef-800 to-black rounded-3xl flex items-center justify-center mb-6 animate-float shadow-2xl border border-white/5">
                    <ChefHat size={48} className="text-chef-primary drop-shadow-[0_0_10px_rgba(226,55,68,0.5)]" />
                 </div>
                 <h2 className={`text-2xl sm:text-3xl font-bold tracking-tight mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>MealOS Online</h2>
                 <p className={`text-sm max-w-xs sm:max-w-md text-center leading-relaxed mb-4 px-4 ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                     System Online. Nutrition, Inventory, and Biometrics tracking engaged. <br className="hidden sm:block" /> Ready for tactical command.
                 </p>
                 {/* Mobile Gamification Trigger */}
                 <button 
                    onClick={() => setShowGamification(true)}
                    className="sm:hidden flex items-center gap-2 px-4 py-2 bg-chef-800 rounded-full border border-chef-accent/30 pointer-events-auto"
                 >
                     <Trophy size={14} className="text-chef-accent" />
                     <span className="text-xs font-bold text-white">Level {gamification.level} &bull; {gamification.title}</span>
                 </button>
              </div>
          )}

          {messages.map((msg) => (
            <ChatMessage 
                key={msg.id} 
                message={msg} 
                onPlayAudio={handleManualPlayAudio} 
                isPlayingAudio={isAudioPlaying && activeMessageId === msg.id}
                onLogMeal={() => handleLogMeal(msg.id)}
                onSave={() => awardXP(20, "ARCHIVE SECURED", 'save')}
            />
          ))}
          
          {isProcessing && messages[messages.length - 1].role === 'user' && (
             <div className="flex gap-3 animate-pulse">
                 <div className="w-8 h-8 rounded-full bg-chef-800 border border-white/10 flex items-center justify-center">
                     <Zap size={14} className="text-chef-primary" />
                 </div>
                 <div className="bg-chef-800/50 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-2">
                     <span className="text-xs font-medium text-gray-400">Processing input data...</span>
                 </div>
             </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </main>

      {/* Floating Input Console (Command Deck) */}
      <InputConsole 
          onInputReady={handleInputReady} 
          isProcessing={isProcessing} 
          onOpenLive={() => setIsLiveMode(true)}
          onOpenStats={() => setShowAgentDashboard(true)}
          onOpenSaved={() => setShowSavedRecipes(true)}
          currentThought={currentThought}
      />
    </div>
  );
};

export default App;
