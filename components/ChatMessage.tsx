
import React, { useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage as ChatMessageType, SavedRecipe } from '../types';
import { User, ChefHat, Play, Pause, Bookmark, Check, Activity, Clock, BarChart3, Flame } from 'lucide-react';
import TimerBoard from './TimerBoard';

interface ChatMessageProps {
  message: ChatMessageType;
  onPlayAudio?: (text: string, msgId: string) => Promise<void>;
  isPlayingAudio?: boolean;
  onLogMeal?: (msgId: string) => void;
  onSave?: () => void;
}

const MacroRing = ({ label, value, unit, color, pct }: { label: string, value: number, unit: string, color: string, pct: number }) => {
    const r = 16;
    const c = 2 * Math.PI * r;
    const offset = c - (pct * c);
    return (
        <div className="flex flex-col items-center gap-1">
            <div className="relative w-10 h-10 shrink-0">
                <svg className="w-full h-full transform -rotate-90">
                    <circle cx="50%" cy="50%" r={r} stroke="#27272a" strokeWidth="4" fill="transparent" />
                    <circle cx="50%" cy="50%" r={r} stroke={color} strokeWidth="4" fill="transparent" strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-gray-300">
                    {Math.round(value)}
                </div>
            </div>
            <span className="text-[10px] text-gray-500 uppercase font-bold">{label}</span>
        </div>
    );
};

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onPlayAudio, isPlayingAudio, onLogMeal, onSave }) => {
  const isUser = message.role === 'user';
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isLogged, setIsLogged] = useState(false);

  // Parse Content
  const { displayText, timerData, isRecipe, recipeTitle, stats, difficulty, times } = useMemo(() => {
      let text = message.text || "";
      
      // Remove Audio/Chrono blocks for display
      const chronoStart = "---CHRONO-LINK-START---";
      const audioStart = "---AUDIO-BRIEF-START---";
      
      let timers = null;
      if (text.includes(chronoStart)) {
          try {
             const jsonPart = text.split(chronoStart)[1].split("---CHRONO-LINK-END---")[0];
             timers = JSON.parse(jsonPart).timers;
          } catch(e) {
             console.warn("Failed to parse timer JSON", e);
          }
      }
      
      text = text.replace(/---CHRONO-LINK-START---[\s\S]*?---CHRONO-LINK-END---/g, '')
                 .replace(/---AUDIO-BRIEF-START---[\s\S]*?---AUDIO-BRIEF-END---/g, '')
                 .trim();

      // Detect Recipe
      const isRecipe = text.includes("# BATTLE PLAN:") || text.includes("# BIO-FUEL ANALYSIS:");
      let recipeTitle = "";
      if (isRecipe) {
          const titleMatch = text.match(/#\s*(?:BATTLE PLAN|BIO-FUEL ANALYSIS):\s*(.*)/);
          if (titleMatch) recipeTitle = titleMatch[1].trim();
          // Remove the title line from display text to avoid duplication in card header
          text = text.replace(/#\s*(?:BATTLE PLAN|BIO-FUEL ANALYSIS):.*/, '');
      }

      // Parse Macros for UI visualization (Regex)
      const cal = text.match(/\|\s*\*\*?TOTAL CALORIES\*\*?\s*\|\s*\*\*?([\d\.]+)/i)?.[1];
      const pro = text.match(/\|\s*\*\*?TOTAL PROTEIN\*\*?\s*\|\s*\*\*?([\d\.]+)/i)?.[1];
      const carb = text.match(/\|\s*Carbs.*\|\s*([\d\.]+)/i)?.[1];
      const fat = text.match(/\|\s*Fats.*\|\s*([\d\.]+)/i)?.[1];

      const stats = cal ? { 
          cal: parseFloat(cal), 
          pro: parseFloat(pro||'0'), 
          carb: parseFloat(carb||'0'), 
          fat: parseFloat(fat||'0') 
      } : null;

      // Remove the Macro Table from text if we have stats (optional clean up)
      if (stats) {
          // Attempt to remove the table rows
          text = text.replace(/\|.*\|/g, (match) => match.includes("TOTAL CALORIES") || match.includes("TOTAL PROTEIN") || match.includes("Carbs") || match.includes("Fats") || match.includes("METRIC") || match.includes(":---") ? "" : match);
      }

      // Parse Meta Info (Difficulty / Time)
      const diffMatch = text.match(/\*\*DIFFICULTY\*\*:\s*(.*?)\s*\|/);
      const prepMatch = text.match(/\*\*PREP TIME\*\*:\s*(.*?)\s*\|/);
      const cookMatch = text.match(/\*\*COOK TIME\*\*:\s*(.*?)(\n|$)/);
      
      const difficulty = diffMatch ? diffMatch[1] : null;
      const times = { prep: prepMatch ? prepMatch[1] : null, cook: cookMatch ? cookMatch[1] : null };
      
      // Clean up the meta line
      if (difficulty) text = text.replace(/\*\*DIFFICULTY\*\*.*(\n|$)/, "");

      return { displayText: text, timerData: timers, isRecipe, recipeTitle, stats, difficulty, times };
  }, [message.text]);

  const handlePlayClick = async () => {
      if (onPlayAudio) {
          setIsGeneratingAudio(true);
          try { await onPlayAudio(message.text, message.id); } finally { setIsGeneratingAudio(false); }
      }
  };

  const handleSave = () => {
      if (isSaved) return;
      const recipes = JSON.parse(localStorage.getItem('chefos_saved_recipes') || '[]');
      recipes.push({ id: Date.now().toString(), title: recipeTitle || "Recipe", content: message.text, timestamp: Date.now() });
      localStorage.setItem('chefos_saved_recipes', JSON.stringify(recipes));
      setIsSaved(true);
      if (onSave) onSave();
  };

  const handleLog = () => {
      if (onLogMeal) { onLogMeal(message.id); setIsLogged(true); }
  };

  // --- RENDERERS ---

  if (isUser) {
      return (
        <div className="flex justify-end mb-6 animate-slide-up w-full">
            <div className="max-w-[85%] sm:max-w-[70%]">
                {message.attachments?.map((att, i) => (
                    <div key={i} className="mb-2 ml-auto w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                        <img src={att.url} className="w-full h-full object-cover" alt="User upload" />
                    </div>
                ))}
                {displayText && (
                    <div className="bg-chef-700 text-white rounded-2xl rounded-tr-sm px-4 py-3 sm:px-5 sm:py-3 shadow-sm font-medium text-sm leading-relaxed break-words">
                        {displayText}
                    </div>
                )}
            </div>
        </div>
      );
  }

  // RECIPE CARD UI
  if (isRecipe) {
      return (
        <div className="flex gap-2 sm:gap-4 mb-8 animate-slide-up group w-full overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-chef-primary flex items-center justify-center shrink-0 shadow-lg shadow-chef-primary/20">
                <ChefHat size={16} className="text-white" />
            </div>
            
            <div className="flex-1 min-w-0 max-w-full">
                <div className="glass-card rounded-3xl overflow-hidden shadow-2xl transition-all hover:shadow-chef-primary/10 border-chef-700">
                    
                    {/* Card Header */}
                    <div className="relative h-28 sm:h-32 bg-gradient-to-r from-chef-primary/20 to-chef-accent/20 flex flex-col justify-end p-4 sm:p-6">
                        <div className="absolute top-0 right-0 p-3 sm:p-4">
                            <button onClick={handleSave} className={`p-2 rounded-full backdrop-blur-md transition-colors ${isSaved ? 'bg-chef-success text-white' : 'bg-black/20 text-white hover:bg-white hover:text-chef-primary'}`}>
                                <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />
                            </button>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight drop-shadow-md break-words pr-8">{recipeTitle}</h2>
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-2 text-xs font-bold text-white/80">
                            {difficulty && <span className="px-2 py-0.5 rounded-full bg-black/30 backdrop-blur-sm uppercase">{difficulty}</span>}
                            {times.prep && <span className="flex items-center gap-1"><Clock size={12}/> {times.prep}</span>}
                        </div>
                    </div>

                    {/* Macros Ribbon */}
                    {stats && (
                        <div className="bg-[#121212] px-4 py-3 sm:px-6 sm:py-4 flex flex-wrap gap-4 items-center justify-between border-b border-white/5">
                             <div className="flex gap-3 sm:gap-4">
                                <MacroRing label="Pro" value={stats.pro} unit="g" pct={stats.pro/50} color="#ec4899" />
                                <MacroRing label="Carb" value={stats.carb} unit="g" pct={stats.carb/100} color="#a855f7" />
                                <MacroRing label="Fat" value={stats.fat} unit="g" pct={stats.fat/40} color="#f97316" />
                             </div>
                             <div className="text-right ml-auto">
                                 <p className="text-xl sm:text-2xl font-bold text-white">{stats.cal}<span className="text-xs font-normal text-gray-500 ml-1">kcal</span></p>
                                 <button 
                                    onClick={handleLog}
                                    disabled={isLogged}
                                    className={`text-[9px] sm:text-[10px] font-bold px-2 py-1 sm:px-3 rounded-full transition-all flex items-center gap-1 ml-auto mt-1 ${isLogged ? 'bg-chef-success text-black' : 'bg-white/10 text-chef-success hover:bg-chef-success hover:text-black'}`}
                                 >
                                     {isLogged ? <Check size={10} /> : <Activity size={10} />}
                                     {isLogged ? 'LOGGED' : 'ADD'}
                                 </button>
                             </div>
                        </div>
                    )}

                    {/* Content Body */}
                    <div className="p-4 sm:p-6 prose prose-invert prose-sm max-w-none text-gray-300 break-words">
                        <ReactMarkdown 
                            components={{
                                h1: ({node, ...props}) => <h3 className="text-lg font-bold text-white mb-2" {...props} />, // Map H1 to H3 visually
                                h2: ({node, ...props}) => <h4 className="text-sm font-bold text-chef-primary uppercase tracking-wider mb-2 mt-4 border-b border-white/10 pb-1" {...props} />, // Section Headers
                                strong: ({node, ...props}) => <strong className="text-white font-bold bg-white/5 px-1 rounded" {...props} />,
                                ul: ({node, ...props}) => <ul className="space-y-2 mb-4 list-disc pl-4" {...props} />,
                                li: ({node, ...props}) => <li className="pl-1" {...props} />,
                            }}
                        >
                            {displayText}
                        </ReactMarkdown>

                        {/* Timers */}
                        {timerData && <TimerBoard timers={timerData} />}
                    </div>
                    
                    {/* Footer Actions */}
                    <div className="p-4 bg-black/20 flex justify-end">
                        <button 
                            onClick={handlePlayClick}
                            disabled={isGeneratingAudio}
                            className="flex items-center gap-2 px-4 py-2 rounded-full bg-chef-800 hover:bg-chef-700 text-xs font-bold text-white transition-all border border-white/5"
                        >
                            {isPlayingAudio ? <Activity size={14} className="animate-pulse text-chef-primary"/> : <Play size={14} />}
                            {isPlayingAudio ? "PLAYING BRIEF..." : "LISTEN TO BRIEF"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
      );
  }

  // STANDARD BOT MESSAGE
  return (
    <div className="flex gap-3 sm:gap-4 mb-6 animate-slide-up w-full">
        <div className="w-8 h-8 rounded-full bg-chef-800 border border-white/10 flex items-center justify-center shrink-0">
            <ChefHat size={16} className="text-gray-400" />
        </div>
        <div className="bg-chef-800/80 rounded-2xl rounded-tl-sm px-4 py-3 sm:px-5 sm:py-4 text-sm text-gray-300 leading-relaxed max-w-[90%] shadow-sm break-words prose prose-invert">
            <ReactMarkdown>{displayText}</ReactMarkdown>
        </div>
    </div>
  );
};

export default ChatMessage;
